/**
 * Describes the shape of a single tool parameter.
 */
export interface ToolParameter {
  /**
   * The name of the parameter.
   */
  name: string;
  /**
   * The data type of the parameter (e.g. "string", "number", etc.).
   */
  type: string;
  /**
   * A description for what the parameter represents.
   */
  description: string;
}

/**
 * Describes the function mapping information used for API calls.
 */
export interface FuncMap {
  /**
   * The name of the function to call (e.g. "api_call").
   */
  function: string;
  /**
   * Method-specific parameters such as the URL and HTTP method.
   */
  parameters: Record<string, string>;
}

/**
 * The interface for a tool function definition.
 */
export interface AgentTool {
  /**
   * The unique name of the function (tool) to call.
   */
  function_name: string;
  /**
   * The function implementation. It may be synchronous or asynchronous.
   * It needs to return a string or a promise that resolves to a string
   * so that the AI Agent can understand the result.
   */
  fn?: (...args: unknown[]) => string | Promise<string>;
  /**
   * A description of what this tool does.
   */
  description: string;
  /**
   * The configuration for mapping this tool to an API call.
   */
  func_map: FuncMap;
  /**
   * An array of parameters that this function expects.
   */
  parameters: ToolParameter[];
  /**
   * An array of required parameter names.
   */
  required: string[];
}

/**
 * The structure of the response after executing a tool function.
 */
export interface ToolResponse {
  /**
   * The unique identifier.
   */
  id: string;
  /**
   * Contains the result for the tool function call.
   */
  function: {
    /**
     * The name of the tool function.
     */
    name: string;
    /**
     * The response returned by the function. This is either the result string or an error message.
     */
    response: string;
  };
}

// Theme interfaces
export interface StartCallButtonTheme {
  primaryColor: string;
  secondaryColor: string;
  shadowColor: string;
  shadowRotateAnimationFromColor: string;
  shadowRotateAnimationToColor: string;
  gradientStop: number;
  circleColors: {
    outer: string;
    inner: string;
  };
  // Optional gradient border configuration
  gradientBorder?: {
    from: string;
    via?: string;
    to: string;
  };
}

export interface VoiceAssistantTheme {
  buttonTheme?: StartCallButtonTheme;
  barVisualizerTheme?: Record<string, string>;
}

export interface VoiceAssistantSelectorOption {
  label: string;
  agentId: string;
  image: string;
  countryCode?: string;
  theme?: VoiceAssistantTheme;
}
