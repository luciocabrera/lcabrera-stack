import { createHandleRequest } from '@lcabrera/ui/server';

const { handleRequest, streamTimeout } = createHandleRequest();

export { streamTimeout };
export default handleRequest;
