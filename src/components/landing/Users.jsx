import { USERS } from '../../lib/content.js';
import { Section } from './Section.jsx';

export function Users() {
  return (
    <Section id="users" eyebrow="05 Users" title="Who acts on the output." tone="alt">
      <table className="reveal w-full border-collapse text-left text-sm">
        <caption className="sr-only">Users and the output that drives their decision</caption>
        <thead>
          <tr className="border-b border-line text-ink-muted">
            <th scope="col" className="py-1 pr-2 font-semibold">User</th>
            <th scope="col" className="py-1 font-semibold">Output that drives the decision</th>
          </tr>
        </thead>
        <tbody>
          {USERS.map(([u, o]) => (
            <tr key={u} className="border-b border-line">
              <th scope="row" className="py-1 pr-2 text-left font-normal text-ink">{u}</th>
              <td className="py-1 text-ink-muted">{o}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}
