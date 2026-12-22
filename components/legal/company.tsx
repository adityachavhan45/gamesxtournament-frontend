import { Edit } from "./LegalLayout";

export const LAST_UPDATED = "9 December 2026";

export function CompanyDetails() {
  return (
    <ul>
      <li>Company: <Edit>Registered company name</Edit></li>
      <li>Registered address: <Edit>Full registered address, City, State, PIN</Edit></li>
      <li>GSTIN: <Edit>GST number</Edit></li>
      <li>Email: <Edit>support email</Edit></li>
    </ul>
  );
}

export function GrievanceOfficer() {
  return (
    <ul>
      <li>Name: <Edit>Grievance Officer name</Edit></li>
      <li>Email: <Edit>grievance email</Edit></li>
      <li>Address: <Edit>Postal address</Edit></li>
      <li>Working hours: Monday–Friday, 10:00 AM – 6:00 PM IST</li>
    </ul>
  );
}
