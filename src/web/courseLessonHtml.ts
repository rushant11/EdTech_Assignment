export const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export const buildCourseLessonHtml = (title: string, description: string): string => {
  const safeTitle = escapeHtml(title);
  const safeDescription = escapeHtml(description);
  const docTitle = `${title} · Lesson`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <title>${escapeHtml(docTitle)}</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 16px; background: #f8fafc; }
    .box { background: white; border-radius: 16px; padding: 16px; }
    h1 { font-size: 22px; margin: 0 0 12px; }
    p { color: #334155; line-height: 1.6; }
  </style>
</head>
<body>
  <div class="box">
    <h1>${safeTitle}</h1>
    <p>${safeDescription}</p>
  </div>
</body>
</html>`;
};
