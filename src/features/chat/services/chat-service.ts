import { streamText } from "ai";
import { ChatMessage } from '@/types';
import { modelResolver } from '@/lib/model-resolver';
import { composioService } from '@/lib/composio-service';

export interface ChatServiceOptions {
  model: string;
  messages: ChatMessage[];
  tools?: string[];
  userId?: string;
}

// Chat service following Single Responsibility Principle
export class ChatService {
  async processChat(options: ChatServiceOptions): Promise<any> {
    const { model, messages, tools = [], userId = "default" } = options;
    
    const resolvedModel = modelResolver.resolve(model);
    const aiMessages = messages.map(m => ({ 
      role: m.role, 
      content: m.content 
    }));

    let composioTools = {};
    
    // Get Composio tools if available and requested
    if (tools.length > 0 && composioService.isAvailable()) {
      try {
        composioTools = await composioService.getTools(userId, tools);
      } catch (error) {
        console.error('Failed to get Composio tools:', error);
      }
    }

    const streamTextOptions: any = {
      model: resolvedModel,
      messages: aiMessages,
      maxSteps: 10,
      experimental_continueSteps: true
    };

    // Add tools if available
    if (Object.keys(composioTools).length > 0) {
      streamTextOptions.tools = composioTools;
      streamTextOptions.maxToolRoundtrips = 3;
      streamTextOptions.toolChoice = "auto";
      streamTextOptions.system = "You are a helpful assistant. When using tools, always provide a clear response based on the tool results. After executing any tool, explain what you found or accomplished.";
    }

    return streamText(streamTextOptions);
  }

  createToolEnabledStream(result: any): ReadableStream {
    return new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        let toolResults: any[] = [];
        let toolCalls: any[] = [];

        try {
          // Process tool calls and results
          for await (const part of result.fullStream) {
            if (part.type === 'tool-call') {
              const toolCallData = {
                type: 'tool-call',
                toolName: part.toolName,
                toolCallId: part.toolCallId,
                args: part.input || {}
              };
              toolCalls.push(toolCallData);

              const toolCallJson = `\n\n__TOOL_CALL__${JSON.stringify(toolCallData)}__TOOL_CALL__\n\n`;
              controller.enqueue(encoder.encode(toolCallJson));
            } else if (part.type === 'tool-result') {
              const toolResultData = {
                type: 'tool-result',
                toolCallId: part.toolCallId,
                toolName: part.toolName,
                result: part.output || {}
              };
              toolResults.push(toolResultData);

              const toolResultJson = `\n\n__TOOL_RESULT__${JSON.stringify(toolResultData)}__TOOL_RESULT__\n\n`;
              controller.enqueue(encoder.encode(toolResultJson));
            }
          }

          // Generate AI response based on tool results
          if (toolResults.length > 0) {
            const responseContent = `Based on the following tool results, please provide a helpful response:\n\n${toolResults.map(tr => `Tool: ${tr.toolName}\nResult: ${JSON.stringify(tr.result, null, 2)}`).join('\n\n')}`;
            
            const responseResult = streamText({
              model: modelResolver.resolve(),
              messages: [{ role: "user", content: responseContent }],
              system: "You are a helpful assistant. Provide a clear, helpful response based on the tool results provided. Summarize and interpret the results for the user."
            });

            for await (const part of responseResult.textStream) {
              controller.enqueue(encoder.encode(part));
            }
          }
        } catch (error) {
          const errorMsg = `\n\nError: ${error instanceof Error ? error.message : 'Unknown error'}`;
          controller.enqueue(encoder.encode(errorMsg));
        } finally {
          controller.close();
        }
      }
    });
  }

  createErrorStream(message: string): ReadableStream {
    const encoder = new TextEncoder();
    return new ReadableStream({
      async start(controller) {
        for (let i = 0; i < message.length; i += 4) {
          controller.enqueue(encoder.encode(message.slice(i, i + 4)));
          await new Promise(r => setTimeout(r, 10));
        }
        controller.close();
      }
    });
  }
}

// Singleton instance
export const chatService = new ChatService();