import Link from "next/link";
import { Accordion } from "@/components/ui/Accordion";

/** Shown on the home page; `answer` is the same text as `content`, used for FAQPage structured data. */
export const FAQ = [
  { id: "legal", answer: "No. These are skill-based tournaments. The entry fee and prize split are fixed before the match, and prizes depend only on how your team performs. There is no betting, wagering or staking on GamesX Tournaments.", title: "Is this betting or gambling?", content: <>No. These are skill-based tournaments. The entry fee and prize split are fixed before the match, and prizes depend only on how your team performs. There is no betting, wagering or staking on GamesX Tournaments.</> },
  { id: "age", answer: "You must be 18 or older, live in India, and have your own account on the game you are registering for.", title: "Who can participate?", content: <>You must be 18 or older, live in India, and have your own account on the game you are registering for.</> },
  { id: "games", answer: "The games we currently host are listed on the Games page. Each game has its own lobbies, modes and rules.", title: "Which games do you support?", content: <>The games we currently host are listed on the <Link href="/games" className="text-fg underline underline-offset-4 hover:text-primary">Games page</Link>. Each game has its own lobbies, modes and rules.</> },
  { id: "room", answer: "The room ID and password show up on the tournament page and in your dashboard 15 minutes before the scheduled start. Only registered teams can see them.", title: "When do I get the room ID and password?", content: <>The room ID and password show up on the tournament page and in your dashboard 15 minutes before the scheduled start. Only registered teams can see them.</> },
  { id: "prize", answer: "Prizes are credited within 48 hours of results being published, after fair-play checks. TDS is deducted where the law requires it.", title: "How are prizes paid?", content: <>Prizes are credited within 48 hours of results being published, after fair-play checks. TDS is deducted where the law requires it.</> },
  { id: "refund", answer: "Entry fees are refunded in full if a tournament is cancelled. See our Refund Policy for details.", title: "Can I get a refund?", content: <>Entry fees are refunded in full if a tournament is cancelled. See our <Link href="/refund-policy" className="text-fg underline underline-offset-4 hover:text-primary">Refund Policy</Link> for details.</> },
  { id: "cheat", answer: "Teams caught cheating are disqualified and may be banned. Read the Fair Play policy to learn how we review reports.", title: "What happens if someone cheats?", content: <>Teams caught cheating are disqualified and may be banned. Read the <Link href="/fair-play" className="text-fg underline underline-offset-4 hover:text-primary">Fair Play policy</Link> to learn how we review reports.</> },
];

export function Faq() {
  return <Accordion items={FAQ} />;
}
