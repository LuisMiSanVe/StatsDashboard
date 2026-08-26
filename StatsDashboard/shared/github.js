(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.GitHubUtils = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  function extractCloneStats(payload) {
    const clones = Array.isArray(payload?.clones) ? payload.clones : [];
    const totalClones = clones.reduce((sum, item) => sum + (Number(item?.count) || 0), 0);
    const totalUniqueClones = clones.reduce((sum, item) => sum + (Number(item?.uniques) || 0), 0);

    return {
      totalClones,
      totalUniqueClones,
      clones,
    };
  }

  function summarizeOwnerCloneTraffic(repos, trafficByRepo) {
    const reposSummary = (repos || []).map((repo) => {
      const stats = trafficByRepo?.[repo.name] || { totalClones: 0, totalUniqueClones: 0 };
      return { ...repo, ...stats };
    });

    return {
      totalClones: reposSummary.reduce((sum, repo) => sum + (Number(repo.totalClones) || 0), 0),
      totalUniqueClones: reposSummary.reduce((sum, repo) => sum + (Number(repo.totalUniqueClones) || 0), 0),
      repos: reposSummary,
    };
  }

  return { extractCloneStats, summarizeOwnerCloneTraffic };
});
