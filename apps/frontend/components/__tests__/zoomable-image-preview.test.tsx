import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ZoomableImagePreview } from "@/components/zoomable-image-preview";

jest.mock("next/image", () => ({
  __esModule: true,
  default: ({ alt, src, onError }: { alt: string; src: string; onError?: () => void }) => (
    // eslint-disable-next-line @next/next/no-img-element -- test stub
    <img alt={alt} src={src} onError={onError} />
  ),
}));

describe("ZoomableImagePreview", () => {
  it("renders the placeholder and no zoom trigger without an image url", () => {
    render(<ZoomableImagePreview src={null} alt="preview-1" placeholder={<span>載入影像中</span>} />);

    expect(screen.getByText("載入影像中")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /放大檢視/ })).not.toBeInTheDocument();
  });

  it("always shows the zoom affordance, without waiting for hover", () => {
    render(<ZoomableImagePreview src="https://example.test/a.jpg" alt="preview-1" />);

    const affordance = screen.getByTestId("zoom-affordance");
    expect(affordance).toBeVisible();
    expect(affordance.className).not.toMatch(/opacity-0|group-hover:opacity/);
  });

  it("opens a full-viewport overlay when the preview is clicked", async () => {
    const user = userEvent.setup();
    render(<ZoomableImagePreview src="https://example.test/a.jpg" alt="preview-1" />);

    await user.click(screen.getByRole("button", { name: "放大檢視 preview-1" }));

    const overlay = screen.getByRole("dialog", { name: "preview-1" });
    expect(overlay).toHaveClass("fixed", "inset-0");
    expect(screen.getByText("100%")).toBeInTheDocument();
  });

  it("zooms in and out from the overlay toolbar", async () => {
    const user = userEvent.setup();
    render(<ZoomableImagePreview src="https://example.test/a.jpg" alt="preview-1" />);
    await user.click(screen.getByRole("button", { name: "放大檢視 preview-1" }));

    expect(screen.getByRole("button", { name: "縮小" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "放大" }));
    expect(screen.getByText("150%")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "縮小" }));
    expect(screen.getByText("100%")).toBeInTheDocument();
  });

  it("keeps the image's own aspect ratio in natural layout and still zooms", async () => {
    const user = userEvent.setup();
    render(
      <ZoomableImagePreview src="https://example.test/a.jpg" alt="upload-7" layout="natural" naturalSize={1200} />
    );

    const trigger = screen.getByRole("button", { name: "放大檢視 upload-7" });
    expect(trigger).toHaveClass("relative", "block", "w-full");
    expect(trigger).not.toHaveClass("absolute");
    expect(screen.getByTestId("zoom-affordance")).toBeVisible();

    await user.click(trigger);
    expect(screen.getByRole("dialog", { name: "upload-7" })).toBeInTheDocument();
  });

  it("shrinks the zoom hint for small thumbnails", () => {
    render(<ZoomableImagePreview src="https://example.test/a.jpg" alt="thumb-7" affordance="compact" />);

    expect(screen.getByTestId("zoom-affordance")).toHaveClass("h-6", "w-6");
  });

  it("omits the zoom hint when asked to", () => {
    render(<ZoomableImagePreview src="https://example.test/a.jpg" alt="thumb-7" affordance="none" />);

    expect(screen.queryByTestId("zoom-affordance")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "放大檢視 thumb-7" })).toBeInTheDocument();
  });

  it("reports a broken image to the caller", () => {
    const onImageError = jest.fn();
    render(
      <ZoomableImagePreview src="https://example.test/gone.jpg" alt="upload-7" onImageError={onImageError} />
    );

    fireEvent.error(screen.getByAltText("upload-7"));
    expect(onImageError).toHaveBeenCalledTimes(1);
  });

  it("closes the overlay with the close button and with Escape", async () => {
    const user = userEvent.setup();
    render(<ZoomableImagePreview src="https://example.test/a.jpg" alt="preview-1" />);

    await user.click(screen.getByRole("button", { name: "放大檢視 preview-1" }));
    await user.click(screen.getByRole("button", { name: "關閉放大檢視" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "放大檢視 preview-1" }));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
