
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import DocxUpload from "../../../../src/features/docs-to-readme/components/docx-upload";

const createFile = (
  name = "sample.docx",
  size = 1024
) => {
  return new File(
    [new Uint8Array(size)],
    name,
    {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    }
  );
};

describe("DocxUpload", () => {
  it("renders the upload interface", () => {
    render(
      <DocxUpload
        file={null}
        onFileSelect={vi.fn()}
        onFileRemove={vi.fn()}
      />
    );

    expect(
      screen.getByText("Drop your Word document here")
    ).toBeInTheDocument();

    expect(screen.getByText(".DOCX only")).toBeInTheDocument();
    expect(screen.getByText("Max 20 MB")).toBeInTheDocument();
  });

  it("renders the file input with DOCX accept types", () => {
    render(
      <DocxUpload
        file={null}
        onFileSelect={vi.fn()}
        onFileRemove={vi.fn()}
      />
    );

    expect(screen.getByLabelText("Choose DOCX file")).toHaveAttribute(
      "accept",
      ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );
  });

  it("accepts a valid DOCX file", () => {
    const onFileSelect = vi.fn();

    render(
      <DocxUpload
        file={null}
        onFileSelect={onFileSelect}
        onFileRemove={vi.fn()}
      />
    );

    const file = createFile();

    fireEvent.change(screen.getByLabelText("Choose DOCX file"), {
      target: { files: [file] },
    });

    expect(onFileSelect).toHaveBeenCalledWith(file);
  });

  it("rejects files with an invalid extension", () => {
    const onFileSelect = vi.fn();

    render(
      <DocxUpload
        file={null}
        onFileSelect={onFileSelect}
        onFileRemove={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText("Choose DOCX file"), {
      target: {
        files: [createFile("sample.pdf")],
      },
    });

    expect(
      screen.getByRole("alert")
    ).toHaveTextContent("Please select a valid .docx Word document.");

    expect(onFileSelect).not.toHaveBeenCalled();
  });

  it("rejects empty files", () => {
    const onFileSelect = vi.fn();

    render(
      <DocxUpload
        file={null}
        onFileSelect={onFileSelect}
        onFileRemove={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText("Choose DOCX file"), {
      target: {
        files: [createFile("empty.docx", 0)],
      },
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "The selected file is empty."
    );

    expect(onFileSelect).not.toHaveBeenCalled();
  });

  it("rejects files exceeding the maximum size", () => {
    const onFileSelect = vi.fn();

    render(
      <DocxUpload
        file={null}
        onFileSelect={onFileSelect}
        onFileRemove={vi.fn()}
        maxSizeMB={1}
      />
    );

    const largeFile = createFile("large.docx", 2 * 1024 * 1024);

    fireEvent.change(screen.getByLabelText("Choose DOCX file"), {
      target: { files: [largeFile] },
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "File size must be less than 1 MB."
    );

    expect(onFileSelect).not.toHaveBeenCalled();
  });

  it("displays the selected file information", () => {
    const file = createFile();

    render(
      <DocxUpload
        file={file}
        onFileSelect={vi.fn()}
        onFileRemove={vi.fn()}
      />
    );

    expect(screen.getByText("sample.docx")).toBeInTheDocument();
    expect(screen.getByText(/1.00 KB/)).toBeInTheDocument();
  });

  it("removes the selected file", () => {
    const onFileRemove = vi.fn();

    render(
      <DocxUpload
        file={createFile()}
        onFileSelect={vi.fn()}
        onFileRemove={onFileRemove}
      />
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Remove selected file",
      })
    );

    expect(onFileRemove).toHaveBeenCalledTimes(1);
  });

  it("does not allow file removal when disabled", () => {
    const onFileRemove = vi.fn();

    render(
      <DocxUpload
        file={createFile()}
        onFileSelect={vi.fn()}
        onFileRemove={onFileRemove}
        disabled
      />
    );

    expect(
      screen.getByRole("button", {
        name: "Remove selected file",
      })
    ).toBeDisabled();
  });

  it("does not accept file selection when disabled", () => {
    const onFileSelect = vi.fn();

    render(
      <DocxUpload
        file={null}
        onFileSelect={onFileSelect}
        onFileRemove={vi.fn()}
        disabled
      />
    );

    fireEvent.change(screen.getByLabelText("Choose DOCX file"), {
      target: { files: [createFile()] },
    });

    expect(onFileSelect).not.toHaveBeenCalled();
  });

  it("supports a custom maximum file size", () => {
    render(
      <DocxUpload
        file={null}
        onFileSelect={vi.fn()}
        onFileRemove={vi.fn()}
        maxSizeMB={5}
      />
    );

    expect(screen.getByText("Max 5 MB")).toBeInTheDocument();
  });

  it("displays the browser privacy message", () => {
    render(
      <DocxUpload
        file={null}
        onFileSelect={vi.fn()}
        onFileRemove={vi.fn()}
      />
    );

    expect(
      screen.getByText(/your document stays in your browser/i)
    ).toBeInTheDocument();
  });
});
