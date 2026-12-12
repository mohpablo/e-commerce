import type { ProductImageUploadResult } from "./productImageUpload";

export function ProductImageUploadResults({
  results,
}: {
  results: ProductImageUploadResult[];
}) {
  const failedCount = results.filter((result) => result.status === "failed").length;

  return (
    <div
      role={failedCount ? "alert" : "status"}
      className="space-y-2 rounded-lg border p-3 text-sm"
    >
      <p className="font-medium">
        {results.length - failedCount} saved · {failedCount} failed
      </p>
      <ul className="space-y-1">
        {results.map((result, index) => (
          <li key={index} className="wrap-break-word">
            <span className="font-medium">{result.fileName}</span>
            {result.status === "saved" ? (
              <span className="text-success"> — Saved to product</span>
            ) : (
              <span className="text-destructive"> — {result.message}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
