import { COMMAND, EVENT } from './constants.js';
import { loadModel } from './model.js?v=91';

let model;
const send = (type, value) => postMessage({ type, value });

self.onmessage = async ({ data }) => {
  try {
    switch (data.type) {
      case COMMAND.LOAD:
        model = await loadModel(percent => send(EVENT.PROGRESS, percent));
        send(model ? EVENT.READY : EVENT.UNSUPPORTED);
        break;
      case COMMAND.ASK: {
        const result = await model.generate(data.messages, token => send(EVENT.TOKEN, token));
        send(EVENT.DONE, result);
        break;
      }
      case COMMAND.STOP:
        model?.interrupt();
        break;
    }
  } catch (error) {
    console.error(error);
    send(EVENT.ERROR);
  }
};
