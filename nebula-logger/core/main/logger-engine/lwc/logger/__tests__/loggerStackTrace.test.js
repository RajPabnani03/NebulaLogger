import LoggerStackTrace from '../loggerStackTrace';

const CHROME_AURA_STACK_TRACE_DEBUG_MODE = require('./data/stack-traces/v64/chrome_aura_debug.json');
const CHROME_AURA_STACK_TRACE_WITHOUT_DEBUG_MODE = require('./data/stack-traces/v64/chrome_aura_without_debug.json');
const CHROME_LWC_STACK_TRACE_DEBUG_MODE = require('./data/stack-traces/v64/chrome_lwc_debug.json');
const CHROME_LWC_STACK_TRACE_WITHOUT_DEBUG_MODE = require('./data/stack-traces/v64/chrome_lwc_without_debug.json');
const EDGE_AURA_STACK_TRACE_DEBUG_MODE = require('./data/stack-traces/v64/edge_aura_debug.json');
const EDGE_AURA_STACK_TRACE_WITHOUT_DEBUG_MODE = require('./data/stack-traces/v64/edge_aura_without_debug.json');
const EDGE_LWC_STACK_TRACE_DEBUG_MODE = require('./data/stack-traces/v64/edge_lwc_debug.json');
const EDGE_LWC_STACK_TRACE_WITHOUT_DEBUG_MODE = require('./data/stack-traces/v64/edge_lwc_without_debug.json');
const FIREFOX_AURA_STACK_TRACE_DEBUG_MODE = require('./data/stack-traces/v64/firefox_aura_debug.json');
const FIREFOX_AURA_STACK_TRACE_WITHOUT_DEBUG_MODE = require('./data/stack-traces/v64/firefox_aura_without_debug.json');
const FIREFOX_LWC_STACK_TRACE_DEBUG_MODE = require('./data/stack-traces/v64/firefox_lwc_debug.json');
const FIREFOX_LWC_STACK_TRACE_WITHOUT_DEBUG_MODE = require('./data/stack-traces/v64/firefox_lwc_without_debug.json');

// These tests are very basic (at least for now), but provide validation
// that the stack trace parsing works as expected.
//
// Each test imports a JSON file, containing an actual stack trace generated
// by the browser (with 1-2 very minor changes for testing purposes). The same
// approach could/should eventually be done using stack traces generated from more
// targets & browsers, but for now we're just testing the parsing logic for
// Chrome, Edge, and Firefox.
describe('logger stack trace parsing tests', () => {
  afterEach(async () => {
    LoggerStackTrace.getIgnoredOrigins().forEach(componentName => LoggerStackTrace.unignoreOrigin(componentName));
    jest.clearAllMocks();
  });

  const SALESFORCE_DOMAIN = 'https://example.lightning.force.com/abc123';
  const createUtilityComponentStackTraceError = () => {
    const error = new Error('custom error');
    error.stack = [
      'Error: custom error',
      `    at Proxy.info (${SALESFORCE_DOMAIN}/modules/c/logger.js:10:5)`,
      `    at Proxy.logMessage (${SALESFORCE_DOMAIN}/modules/c/myLoggingUtils.js:20:7)`,
      `    at Proxy.handleClick (${SALESFORCE_DOMAIN}/modules/c/accountCard.js:30:9)`
    ].join('\n');
    return error;
  };

  it('uses the first non-logger component as the origin by default', async () => {
    const originStackTrace = new LoggerStackTrace().parse(createUtilityComponentStackTraceError());

    expect(originStackTrace.componentName).toEqual('c/myLoggingUtils');
    expect(originStackTrace.functionName).toEqual('logMessage');
    expect(originStackTrace.metadataType).toEqual('LightningComponentBundle');
  });

  it.each([['c/myLoggingUtils'], ['myLoggingUtils'], ['c/myLoggingUtils.js'], [' myLoggingUtils ']])('skips ignored origin "%s"', async componentName => {
    LoggerStackTrace.ignoreOrigin(componentName);

    const originStackTrace = new LoggerStackTrace().parse(createUtilityComponentStackTraceError());

    expect(originStackTrace.componentName).toEqual('c/accountCard');
    expect(originStackTrace.functionName).toEqual('handleClick');
    expect(originStackTrace.metadataType).toEqual('LightningComponentBundle');
    expect(originStackTrace.parsedStackTraceString).not.toContain('myLoggingUtils');
  });

  it('uses the ignored component again after it is unignored', async () => {
    LoggerStackTrace.ignoreOrigin('c/myLoggingUtils');
    expect(LoggerStackTrace.getIgnoredOrigins()).toEqual(['c/myLoggingUtils']);

    LoggerStackTrace.unignoreOrigin('c/myLoggingUtils');
    const originStackTrace = new LoggerStackTrace().parse(createUtilityComponentStackTraceError());

    expect(LoggerStackTrace.getIgnoredOrigins()).toEqual([]);
    expect(originStackTrace.componentName).toEqual('c/myLoggingUtils');
  });

  it.each([[undefined], [null], [''], ['   '], [123]])('ignores invalid component name "%s"', async componentName => {
    LoggerStackTrace.ignoreOrigin(componentName);

    expect(LoggerStackTrace.getIgnoredOrigins()).toEqual([]);
  });

  it('correctly handles undefined error', async () => {
    const originStackTraceError = undefined;
    const loggerStackTrace = new LoggerStackTrace();

    const originStackTrace = loggerStackTrace.parse(originStackTraceError);

    expect(originStackTrace.componentName).toBeUndefined();
    expect(originStackTrace.functionName).toBeUndefined();
    expect(originStackTrace.metadataType).toBeUndefined();
  });

  it('correctly handles non-null error with undefined stack trace', async () => {
    const originStackTraceError = new Error();
    originStackTraceError.stack = undefined;
    const loggerStackTrace = new LoggerStackTrace();

    const originStackTrace = loggerStackTrace.parse(originStackTraceError);

    expect(originStackTrace.componentName).toBeUndefined();
    expect(originStackTrace.functionName).toBeUndefined();
    expect(originStackTrace.metadataType).toBeUndefined();
  });

  it('correctly parses Chrome Aura stack trace when debug mode is enabled', async () => {
    const loggerStackTrace = new LoggerStackTrace();

    const originStackTrace = loggerStackTrace.parse(CHROME_AURA_STACK_TRACE_DEBUG_MODE);

    expect(originStackTrace.componentName).toEqual('c/loggerChromeAuraEmbedDemo');
    expect(originStackTrace.functionName).toEqual('saveLogWithDebugExample');
    expect(originStackTrace.metadataType).toEqual('AuraDefinitionBundle');
  });

  it('correctly parses Chrome Aura stack trace when debug mode is disabled', async () => {
    const loggerStackTrace = new LoggerStackTrace();

    const originStackTrace = loggerStackTrace.parse(CHROME_AURA_STACK_TRACE_WITHOUT_DEBUG_MODE);

    expect(originStackTrace.componentName).toEqual('c/loggerChromeAuraEmbedDemo');
    expect(originStackTrace.functionName).toEqual('saveLogWithoutDebugExample');
    expect(originStackTrace.metadataType).toEqual('AuraDefinitionBundle');
  });

  it('correctly parses Chrome LWC stack trace when debug mode is enabled', async () => {
    const loggerStackTrace = new LoggerStackTrace();

    const originStackTrace = loggerStackTrace.parse(CHROME_LWC_STACK_TRACE_DEBUG_MODE);

    expect(originStackTrace.componentName).toEqual('c/loggerChromeLWCEmbedDemo');
    expect(originStackTrace.functionName).toEqual('logInfoWithDebugExample');
    expect(originStackTrace.metadataType).toEqual('LightningComponentBundle');
  });

  it('correctly parses Chrome LWC stack trace when debug mode is disabled', async () => {
    const loggerStackTrace = new LoggerStackTrace();

    const originStackTrace = loggerStackTrace.parse(CHROME_LWC_STACK_TRACE_WITHOUT_DEBUG_MODE);

    expect(originStackTrace.componentName).toEqual('c/loggerChromeLWCImportDemo');
    expect(originStackTrace.functionName).toEqual('logInfoWithoutDebugExample');
    expect(originStackTrace.metadataType).toEqual('LightningComponentBundle');
  });

  it('correctly parses Edge Aura stack trace when debug mode is enabled', async () => {
    const loggerStackTrace = new LoggerStackTrace();

    const originStackTrace = loggerStackTrace.parse(EDGE_AURA_STACK_TRACE_DEBUG_MODE);

    expect(originStackTrace.componentName).toEqual('c/loggerEdgeAuraEmbedDemo');
    expect(originStackTrace.functionName).toEqual('saveLogWithDebugExample');
    expect(originStackTrace.metadataType).toEqual('AuraDefinitionBundle');
  });

  it('correctly parses Edge Aura stack trace when debug mode is disabled', async () => {
    const loggerStackTrace = new LoggerStackTrace();

    const originStackTrace = loggerStackTrace.parse(EDGE_AURA_STACK_TRACE_WITHOUT_DEBUG_MODE);

    expect(originStackTrace.componentName).toEqual('c/loggerEdgeAuraEmbedDemo');
    expect(originStackTrace.functionName).toEqual('saveLogWithoutDebugExample');
    expect(originStackTrace.metadataType).toEqual('AuraDefinitionBundle');
  });

  it('correctly parses Edge LWC stack trace when debug mode is enabled', async () => {
    const loggerStackTrace = new LoggerStackTrace();

    const originStackTrace = loggerStackTrace.parse(EDGE_LWC_STACK_TRACE_DEBUG_MODE);

    expect(originStackTrace.componentName).toEqual('c/loggerEdgeLWCEmbedDemo');
    expect(originStackTrace.functionName).toEqual('logInfoWithDebugExample');
    expect(originStackTrace.metadataType).toEqual('LightningComponentBundle');
  });

  it('correctly parses Edge LWC stack trace when debug mode is disabled', async () => {
    const loggerStackTrace = new LoggerStackTrace();

    const originStackTrace = loggerStackTrace.parse(EDGE_LWC_STACK_TRACE_WITHOUT_DEBUG_MODE);

    expect(originStackTrace.componentName).toEqual('c/loggerEdgeLWCEmbedDemo');
    expect(originStackTrace.functionName).toEqual('logInfoWithoutDebugExample');
    expect(originStackTrace.metadataType).toEqual('LightningComponentBundle');
  });

  it('correctly parses Firefox Aura stack trace when debug mode is enabled', async () => {
    const loggerStackTrace = new LoggerStackTrace();

    const originStackTrace = loggerStackTrace.parse(FIREFOX_AURA_STACK_TRACE_DEBUG_MODE);

    expect(originStackTrace.componentName).toEqual('c/loggerFirefoxAuraEmbedDemo');
    expect(originStackTrace.functionName).toEqual('saveLogWithDebugExample');
    expect(originStackTrace.metadataType).toEqual('AuraDefinitionBundle');
  });

  it('correctly parses Firefox Aura stack trace when debug mode is disabled', async () => {
    const loggerStackTrace = new LoggerStackTrace();

    const originStackTrace = loggerStackTrace.parse(FIREFOX_AURA_STACK_TRACE_WITHOUT_DEBUG_MODE);

    expect(originStackTrace.componentName).toEqual('c/loggerFirefoxAuraEmbedDemo');
    expect(originStackTrace.functionName).toEqual('saveLogWithoutDebugExample');
    expect(originStackTrace.metadataType).toEqual('AuraDefinitionBundle');
  });

  it('correctly parses Firefox LWC stack trace when debug mode is enabled', async () => {
    const loggerStackTrace = new LoggerStackTrace();

    const originStackTrace = loggerStackTrace.parse(FIREFOX_LWC_STACK_TRACE_DEBUG_MODE);

    expect(originStackTrace.componentName).toEqual('c/loggerFirefoxLWCImportDemo');
    expect(originStackTrace.functionName).toEqual('logInfoWithDebugExample');
    expect(originStackTrace.metadataType).toEqual('LightningComponentBundle');
  });

  it('correctly parses Firefox LWC stack trace when debug mode is disabled', async () => {
    const loggerStackTrace = new LoggerStackTrace();

    const originStackTrace = loggerStackTrace.parse(FIREFOX_LWC_STACK_TRACE_WITHOUT_DEBUG_MODE);

    expect(originStackTrace.componentName).toEqual('c/loggerFirefoxLWCImportDemo');
    expect(originStackTrace.functionName).toEqual('logInfoWithoutDebugExample');
    expect(originStackTrace.metadataType).toEqual('LightningComponentBundle');
  });
});
