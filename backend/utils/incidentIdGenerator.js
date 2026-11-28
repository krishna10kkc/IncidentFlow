import Incident from '../models/Incident.js';

/**
 * Generate a sequential, human-readable Incident ID
 * Format: INC-YYYY-XXXX (e.g. INC-2026-0001)
 */
export const generateIncidentId = async () => {
  const currentYear = new Date().getFullYear();
  const prefix = `INC-${currentYear}-`;

  // Find incident with the highest incidentId for current year
  const latestIncident = await Incident.findOne({
    incidentId: new RegExp(`^${prefix}`),
  })
    .sort({ incidentId: -1 })
    .select('incidentId')
    .lean();

  let nextSequence = 1;
  if (latestIncident && latestIncident.incidentId) {
    const parts = latestIncident.incidentId.split('-');
    if (parts.length === 3) {
      const parsed = parseInt(parts[2], 10);
      if (!isNaN(parsed)) {
        nextSequence = parsed + 1;
      }
    }
  }

  // Ensure unique ID even under concurrency
  let candidateId = `${prefix}${String(nextSequence).padStart(4, '0')}`;
  while (await Incident.exists({ incidentId: candidateId })) {
    nextSequence += 1;
    candidateId = `${prefix}${String(nextSequence).padStart(4, '0')}`;
  }

  return candidateId;
};
