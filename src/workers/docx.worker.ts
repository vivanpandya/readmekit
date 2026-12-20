
import mammoth from "mammoth";

export type DocxWorkerRequest = {
  id: string;
  file: ArrayBuffer;
};

export type DocxWorkerResponse =
  | {
      id: string;
      success: true;
      html: string;
      messages: string[];
    }
  | {
      id: string;
      success: false;
      error: string;
    };

const workerScope = self as unknown as {
  onmessage: ((event: MessageEvent<DocxWorkerRequest>) => void) | null;
  postMessage: (message: DocxWorkerResponse) => void;
};

workerScope.onmessage = async (
  event: MessageEvent<DocxWorkerRequest>
) => {
  const { id, file } = event.data;

  try {
    if (!(file instanceof ArrayBuffer)) {
      throw new Error("Invalid DOCX file data.");
    }

    const result = await mammoth.convertToHtml({
      arrayBuffer: file,
    });

    const response: DocxWorkerResponse = {
      id,
      success: true,
      html: result.value,
      messages: result.messages.map((message) => message.message),
    };

    workerScope.postMessage(response);
  } catch (error) {
    const response: DocxWorkerResponse = {
      id,
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to convert DOCX file.",
    };

    workerScope.postMessage(response);
  }
};

export {};
