/**
 * Write one of the application's documents, only if it is still at the version
 * the caller worked from. The check and the write are one statement, so two
 * saves arriving together cannot both pass. Returns the new version, or null
 * when the document has moved on. `expected` is 0 for one not stored yet.
 */
export async function saveDocument(tx, { key, data, expected, userId = null }) {
  const version = expected + 1;
  if (expected === 0) {
    const { count } = await tx.appState.createMany({
      data: [{ key, data, version, updatedBy: userId }], skipDuplicates: true,
    });
    if (!count) return null;
  } else {
    const { count } = await tx.appState.updateMany({
      where: { key, version: expected }, data: { data, version, updatedBy: userId },
    });
    if (!count) return null;
  }
  await tx.appStateRevision.create({ data: { key, version, data, updatedBy: userId } });
  // Keep a rolling window of revisions rather than every save for ever.
  await tx.appStateRevision.deleteMany({ where: { key, version: { lt: version - 50 } } });
  return version;
}
