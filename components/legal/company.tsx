export const LAST_UPDATED = "29 December 2026";

const SUPPORT_EMAIL = "gamesxtournaments@gmail.com";

export function CompanyDetails() {
  return (
    <ul>
      <li>Platform: GamesX Tournaments</li>
      <li>
        Email: <a href={`mailto:${SUPPORT_EMAIL}`} className="text-primary underline">{SUPPORT_EMAIL}</a>
      </li>
    </ul>
  );
}

export function GrievanceOfficer() {
  return (
    <ul>
      <li>
        Email: <a href={`mailto:${SUPPORT_EMAIL}`} className="text-primary underline">{SUPPORT_EMAIL}</a>
      </li>
      <li>Working hours: Monday–Friday, 10:00 AM – 6:00 PM IST</li>
    </ul>
  );
}
