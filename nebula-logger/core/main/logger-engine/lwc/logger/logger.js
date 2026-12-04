//------------------------------------------------------------------------------------------------//
// This file is part of the Nebula Logger project, released under the MIT License.                //
// See LICENSE file or go to https://github.com/jongpie/NebulaLogger for full license details.    //
//------------------------------------------------------------------------------------------------//

import { LightningElement, api } from 'lwc';
import LoggerService from './loggerService';

export default class Logger extends LightningElement {
  #loggerService = new LoggerService();

  /**
   * @description Returns **read-only** information about the current user's settings, stored in `LoggerSettings__c`
   * @return {ComponentLogger.ComponentLoggerSettings} The current user's instance of the Apex class `ComponentLogger.ComponentLoggerSettings`
   */
  @api
  getUserSettings() {
    return this.#loggerService.getUserSettings();
  }

  /**
   * @description Sets multiple field values on the builder's `LogEntryEvent__e` record
   * @param  {Object} fieldToValue An object containing the custom field name as a key, with the corresponding value to store.
   *                      Example: `{"SomeField__c": "some value", "AnotherField__c": "another value"}`
   */
  @api
  setField(fieldToValue) {
    this.#loggerService.setField(fieldToValue);
  }

  /**
   * @description Sets the scenario name for the current transaction - this is stored in `LogEntryEvent__e.Scenario__c`
   *              and `Log__c.Scenario__c`, and can be used to filter & group logs
   * @param  {String} scenario The name to use for the current transaction's scenario
   */
  @api
  setScenario(scenario) {
    this.#loggerService.setScenario(scenario);
  }

  /**
   * @description Relates the logs saved by this logger to a parent log (via `Log__c.ParentLog__c`).
   *              This is the JavaScript equivalent of the Apex method `Logger.setParentLogTransactionId()`, and applies to
   *              any entries created after it's called. For example, an Apex method can return `Logger.getTransactionId()`,
   *              and the component can then use that value so its log is related to the Apex method's log.
   * @param  {String} parentLogTransactionId The transaction ID of the parent log
   */
  @api
  setParentLogTransactionId(parentLogTransactionId) {
    this.#loggerService.setParentLogTransactionId(parentLogTransactionId);
  }

  /**
   * @description Returns the parent log's transaction ID that was set via `setParentLogTransactionId()`
   * @return {String} The parent log's transaction ID
   */
  @api
  getParentLogTransactionId() {
    return this.#loggerService.getParentLogTransactionId();
  }

  /**
   * @description Returns the transaction ID of the log most recently saved by this logger.
   *              The value is `undefined` until `saveLog()` has successfully saved at least 1 entry.
   *              Pass this value to Apex & call `Logger.setParentLogTransactionId()` to relate the Apex log to this component's log.
   * @return {String} The transaction ID of the most recently saved log
   */
  @api
  getTransactionId() {
    return this.#loggerService.getTransactionId();
  }

  /**
   * @description Ignores a component when determining the origin of log entries - this is the JavaScript equivalent of the
   *              Apex method `Logger.ignoreOrigin()`, and is useful for shared utility components that call the logger on behalf of other components
   * @param  {String} componentName The name of the component to ignore (e.g., `c/myLoggingUtils` or `myLoggingUtils`)
   */
  @api
  ignoreOrigin(componentName) {
    this.#loggerService.ignoreOrigin(componentName);
  }

  /**
   * @description Stops ignoring a component that was previously ignored via `ignoreOrigin()`
   * @param  {String} componentName The name of the component to stop ignoring
   */
  @api
  unignoreOrigin(componentName) {
    this.#loggerService.unignoreOrigin(componentName);
  }

  /**
   * @description Creates a new log entry with logging level == `LoggingLevel.ERROR`,
   *              automatically saves the log, and then throws the provided exception
   * @param {String} message The string to use to set the entry's message field
   * @param {Error} exception The instance of a JavaScript `Error` object to use, or an Apex HTTP error to use
   * @return {LogEntryBuilder} The new entry's instance of `LogEntryEventBuilder`, useful for chaining methods
   */
  @api
  exception(message, exception) {
    // An error has to be initialized here (in logger.js, not loggerService.js) to use for stack trace parsing
    // so that the stack trace is accurate/has full context when the logger LWC is embedded in a component's markup
    this.#loggerService.exception(message, exception, new Error());
  }

  /**
   * @description Creates a new log entry with logging level == `LoggingLevel.ERROR`
   * @param {String} message The string to use to set the entry's message field
   * @return {LogEntryBuilder} The new entry's instance of `LogEntryEventBuilder`, useful for chaining methods
   */
  @api
  error(message) {
    // An error has to be initialized here (in logger.js, not loggerService.js) to use for stack trace parsing
    // so that the stack trace is accurate/has full context when the logger LWC is embedded in a component's markup
    return this.#loggerService.error(message, new Error());
  }

  /**
   * @description Creates a new log entry with logging level == `LoggingLevel.WARN`
   * @param {String} message The string to use to set the entry's message field
   * @return {LogEntryBuilder} The new entry's instance of `LogEntryEventBuilder`, useful for chaining methods
   */
  @api
  warn(message) {
    // An error has to be initialized here (in logger.js, not loggerService.js) to use for stack trace parsing
    // so that the stack trace is accurate/has full context when the logger LWC is embedded in a component's markup
    return this.#loggerService.warn(message, new Error());
  }

  /**
   * @description Creates a new log entry with logging level == `LoggingLevel.INFO`
   * @param {String} message The string to use to set the entry's message field
   * @return {LogEntryBuilder} The new entry's instance of `LogEntryEventBuilder`, useful for chaining methods
   */
  @api
  info(message) {
    // An error has to be initialized here (in logger.js, not loggerService.js) to use for stack trace parsing
    // so that the stack trace is accurate/has full context when the logger LWC is embedded in a component's markup
    return this.#loggerService.info(message, new Error());
  }

  /**
   * @description Creates a new log entry with logging level == `LoggingLevel.DEBUG`
   * @param {String} message The string to use to set the entry's message field
   * @return {LogEntryBuilder} The new entry's instance of `LogEntryEventBuilder`, useful for chaining methods
   */
  @api
  debug(message) {
    // An error has to be initialized here (in logger.js, not loggerService.js) to use for stack trace parsing
    // so that the stack trace is accurate/has full context when the logger LWC is embedded in a component's markup
    return this.#loggerService.debug(message, new Error());
  }

  /**
   * @description Creates a new log entry with logging level == `LoggingLevel.FINE`
   * @param {String} message The string to use to set the entry's message field
   * @return {LogEntryBuilder} The new entry's instance of `LogEntryEventBuilder`, useful for chaining methods
   */
  @api
  fine(message) {
    // An error has to be initialized here (in logger.js, not loggerService.js) to use for stack trace parsing
    // so that the stack trace is accurate/has full context when the logger LWC is embedded in a component's markup
    return this.#loggerService.fine(message, new Error());
  }

  /**
   * @description Creates a new log entry with logging level == `LoggingLevel.FINER`
   * @param {String} message The string to use to set the entry's message field
   * @return {LogEntryBuilder} The new entry's instance of `LogEntryEventBuilder`, useful for chaining methods
   */
  @api
  finer(message) {
    // An error has to be initialized here (in logger.js, not loggerService.js) to use for stack trace parsing
    // so that the stack trace is accurate/has full context when the logger LWC is embedded in a component's markup
    return this.#loggerService.finer(message, new Error());
  }

  /**
   * @description Creates a new log entry with logging level == `LoggingLevel.FINEST`
   * @param {String} message The string to use to set the entry's message field
   * @return {LogEntryBuilder} The new entry's instance of `LogEntryEventBuilder`, useful for chaining methods
   */
  @api
  finest(message) {
    // An error has to be initialized here (in logger.js, not loggerService.js) to use for stack trace parsing
    // so that the stack trace is accurate/has full context when the logger LWC is embedded in a component's markup
    return this.#loggerService.finest(message, new Error());
  }

  /**
   * @description Returns the number of entries that have been generated but not yet saved
   * @return {Integer} The buffer's current size
   */
  @api
  getBufferSize() {
    return this.#loggerService.getBufferSize();
  }

  /**
   * @description Discards any entries that have been generated but not yet saved
   */
  @api
  flushBuffer() {
    this.#loggerService.flushBuffer();
  }

  /**
   * @description Saves any entries in Logger's buffer, using the specified save method for only this call
   *              All subsequent calls to saveLog() will use the transaction save method
   * @param  {String} saveMethod The enum value of Logger.SaveMethod to use for this specific save action
   * @return {Promise<String>} A Promise that resolves the transaction ID of the saved log, or `undefined` when there were no entries to save
   */
  @api
  async saveLog(saveMethodName) {
    return this.#loggerService.saveLog(saveMethodName);
  }
}

/**
 * @description Deprecated - use `getLogger()` instead
 *              Async function that returns a fully-loaded logger service.
 *              Requires some code to be executed async, so the service is not immediately available.
 *              Example: `const logger = await createLogger();`
 * @return {Promise<LoggerService>} A Promise that resolves an instance of `LoggerService`
 */
export async function createLogger() {
  const service = getLogger();
  await Promise.resolve('Resolve Apex call for user settings');
  return service;
}

/**
 * @description Recommended approach
 *              Synchronous function that returns a ready-to-use logger service.
 *              Internally, some code is still executed async, but the service can immediately
 *              be used, without awaiting a Promise
 *              Example: `const logger = getLogger();`
 * @return {LoggerService} An instance of `LoggerService`
 */
export function getLogger() {
  return new LoggerService();
}
