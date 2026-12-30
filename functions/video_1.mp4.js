// Serves video_1.mp4 with byte-range support, which iPhones and Safari need to play video.
export async function onRequestGet({ request, env }) {
  const asset = await env.ASSETS.fetch(new Request(request.url));
  const headers = new Headers(asset.headers);
  headers.set("Accept-Ranges", "bytes");
  headers.set("Content-Type", "video/mp4");

  const match = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("Range") || "");
  if (!asset.ok || !match || (!match[1] && !match[2])) {
    return new Response(asset.body, { status: asset.status, headers });
  }

  const data = await asset.arrayBuffer();
  const size = data.byteLength;
  let start, end;
  if (match[1]) {
    start = Number(match[1]);
    end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  } else {
    start = Math.max(size - Number(match[2]), 0);
    end = size - 1;
  }
  if (start > end) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }

  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(data.slice(start, end + 1), { status: 206, headers });
}
