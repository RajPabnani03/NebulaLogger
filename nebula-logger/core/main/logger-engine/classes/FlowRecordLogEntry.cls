//------------------------------------------------------------------------------------------------//
// This file is part of the Nebula Logger project, released under the MIT License.                //
// See LICENSE file or go to https://github.com/jongpie/NebulaLogger for full license details.    //
//------------------------------------------------------------------------------------------------//

/**
 * @group Logger Engine
 * @description Handles adding new log entries in Flow for a particular `SObject` record
 * @see FlowLogEntry
 * @see FlowCollectionLogEntry
 * @see FlowLogger
 * @see Logger
 * @see LogEntryEventBuilder
 */
@SuppressWarnings('PMD.AvoidGlobalModifier')
global inherited sharing class FlowRecordLogEntry {
  /**
   * @description The API name of the Flow creating the log entry.
   *   Due to Salesforce limitations, this cannot be automatically determined
   */
  @InvocableVariable(required=true label='Flow API Name' description='Enter the API name of this flow. Salesforce does not supply it automatically.')
  global String flowName;

  /**
   * @description The message to log
   */
  @InvocableVariable(required=true label='Log Entry Message' description='Enter the message to include in the log entry.')
  global String message;

  /**
   * @description The record to relate to this log entry - the record's JSON is automatically added to the log entry
   */
  @InvocableVariable(required=false label='Record' description='Provide a record to include its field values as JSON in this log entry.')
  global SObject record;

  /**
   * @description Defaults to ERROR when a fault message is provided, or DEBUG otherwise.
   */
  @InvocableVariable(
    required=false
    label='(Optional) Logging Level'
    description='Use ERROR, WARN, INFO, DEBUG, FINE, FINER, or FINEST. Leave blank for ERROR with a fault message or DEBUG otherwise.'
  )
  global String loggingLevelName;

  /**
   * @description Optionally log a Flow fault error message
   */
  @InvocableVariable(
    required=false
    label='(Optional) Flow Fault Error Message'
    description='On a fault path, pass $Flow.FaultMessage to include the error in the log entry.'
  )
  global String faultMessage;

  /**
   * @description Optionally rollback Database operations executed until Apex action was called and save the log entry.
   */
  @InvocableVariable(
    required=false
    label='(Optional) Throw FlowException for Fault Error Message'
    description='Set to true to save pending entries via the event bus and throw a FlowException. If no fault message is provided, a generic message is used.'
  )
  global Boolean shouldThrowFaultMessageException;

  /**
   * @description Optionally choose to save any pending log entries
   */
  @InvocableVariable(
    required=false
    label='(Optional) Save Log'
    description='Set to true to save all pending log entries, including this one. Defaults to false.'
  )
  global Boolean saveLog;

  /**
   * @description Optionally choose the save method to use when 'Save Log' is true
   */
  @InvocableVariable(
    required=false
    label='(Optional) Save Method'
    description='When Save Log is true, use EVENT_BUS, QUEUEABLE, REST, or SYNCHRONOUS_DML. Leave blank to use the current logger save method.'
  )
  global String saveMethodName;

  /**
   * @description Optionally specify the name to use for the current transaction's scenario
   */
  @InvocableVariable(
    required=false
    label='(Optional) Scenario'
    description='Name the scenario for this transaction so its log entries can be grouped by scenario.'
  )
  global String scenario;

  /**
   * @description Optionally provide a comma-separated String of tags to dynamically assign to the log entry
   */
  @InvocableVariable(
    required=false
    label='(Optional) Tags (comma-separated)'
    description='Enter tags for this log entry separated by commas, for example Authentication,Login.'
  )
  global String tagsString;

  /**
   * @description Optionally provide a comma-separated String of tags to dynamically assign to the log entry
   */
  @InvocableVariable(required=false label='DEPRECATED: Use \'Tags\' Instead')
  public List<String> topics;

  public DateTime timestamp = System.now();

  /**
   * @description Invocable method for adding record entries via flow or process builder
   * @param flowRecordLogEntries The list of FlowRecordLogEntry instances to save
   * @return The current transaction's ID (based on `Logger.getTransactionId()`)
   */
  @InvocableMethod(
    category='Logging'
    label='Add Log Entry for an SObject Record'
    description='Creates a log entry for a flow or process builder and stores the record as JSON'
  )
  global static List<String> addFlowRecordEntries(List<FlowRecordLogEntry> flowRecordLogEntries) {
    List<FlowLogger.LogEntry> shadowLogEntries = new List<FlowLogger.LogEntry>();
    for (FlowRecordLogEntry flowRecordLogEntry : flowRecordLogEntries) {
      FlowLogger.LogEntry shadowLogEntry = (FlowLogger.LogEntry) System.JSON.deserialize(System.JSON.serialize(flowRecordLogEntry), FlowLogger.LogEntry.class);
      shadowLogEntry.addToLoggerBuffer()?.setRecord(flowRecordLogEntry.record);

      shadowLogEntries.add(shadowLogEntry);
    }

    return FlowLogger.addEntries(shadowLogEntries);
  }
}
