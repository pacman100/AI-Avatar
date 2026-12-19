import { LIMITS, MODEL } from './constants.js?v=91';
import { generationContext } from './grounding.js?v=91';
import loadProfile from './context.js?v=91';

export async function loadModel(onProgress) {
  const adapter = await navigator.gpu?.requestAdapter();
  if (!adapter) return null;
  const runtime = await import(MODEL.runtime);
  const profile = await loadProfile();
  const engine = new runtime.MLCEngine({
    initProgressCallback: ({ progress }) => {
      onProgress(Math.min(LIMITS.preparingPercent, Math.floor(progress * 100)));
    },
  });
  await engine.reload(MODEL.id, { context_window_size: MODEL.maxSequenceLength });
  return {
    interrupt() {
      void engine.interruptGenerate();
    },
    async generate(messages, onToken) {
      const { turns } = generationContext(profile, messages);
      const generation = { ...MODEL.generation };
      const completion = await engine.chat.completions.create({
        messages: turns,
        stream: true,
        ...generation,
        extra_body: { enable_thinking: MODEL.reasoning.enabled },
      });
      let finishReason = null;
      for await (const chunk of completion) {
        const choice = chunk.choices[0];
        if (choice?.finish_reason != null) finishReason = choice.finish_reason;
        const content = choice?.delta?.content;
        if (typeof content === 'string' && content) onToken(content);
      }
      return { finishReason, generation };
    },
  };
}
