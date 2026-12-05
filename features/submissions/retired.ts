export function retiredEndpoint() {
  return Response.json(
    {
      error:
        "This endpoint has been retired and tool submissions are currently paused.",
    },
    { status: 410, headers: { "Cache-Control": "no-store" } },
  );
}
