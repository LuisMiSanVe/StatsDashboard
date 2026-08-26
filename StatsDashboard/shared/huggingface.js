(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.HuggingFaceUtils = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  function resolveHuggingFaceDownloads(data) {
    const candidates = [
      data?.downloadsAllTime,
      data?.downloads_all_time,
      data?.downloadCount,
      data?.download_count,
      data?.downloadsAllTimeCount,
      data?.downloads_all_time_count,
      data?.stats?.downloads,
      data?.stats?.downloadsAllTime,
      data?.stats?.downloads_all_time,
      data?.cardData?.downloads,
      data?.cardData?.downloadsAllTime,
      data?.cardData?.downloads_all_time,
      data?.downloads,
    ];

    for (const candidate of candidates) {
      if (typeof candidate === 'number' && Number.isFinite(candidate)) {
        return candidate;
      }
      if (typeof candidate === 'string' && candidate.trim() !== '') {
        const parsed = Number(candidate);
        if (Number.isFinite(parsed)) return parsed;
      }
    }

    return 0;
  }

  return { resolveHuggingFaceDownloads };
});
