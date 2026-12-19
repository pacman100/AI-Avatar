import { COMMAND, EVENT } from './constants.js';
import { loadModel } from './model.js?v=61';

let model;
const send = (type, value) => postMessage({ type, value });

self.onmessage = async ({ data }) => {
  try {
    switch (data.type) {
      case COMMAND.LOAD:
        model = await loadModel(percent => send(EVENT.PROGRESS, percent));
        send(model ? EVENT.READY : EVENT.UNSUPPORTED);
        break;
      case COMMAND.ASK:
        await model.generate(data.messages, token => send(EVENT.TOKEN, token));
        send(EVENT.DONE);
        break;
      case COMMAND.STOP:
        model?.interrupt();
        break;
    }
  } catch (error) {
    console.error(error);
    send(EVENT.ERROR);
  }
};
