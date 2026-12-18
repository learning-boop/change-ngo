import { PAGE } from '../shared'
import { Doc, type Part } from './Legal'

/* Guidelines for volunteers, visitors and donors.
   A DRAFT in our words: Change NGO should read it, above all the parts on children and on money. */
const Tel = () => <a href="tel:08666666660">0866 666 6660</a>
const PARTS: Part[] = [
  ['event', 'Before you come to an event', <>
    <p>Tell the team you are coming, so that there is a place and a task for you.</p>
    <ul>
      <li>Come on time, and tell your coordinator if you can no longer come.</li>
      <li>Bring water, and wear simple, comfortable clothes and shoes.</li>
      <li>Bring proof of identity. Places such as schools, hospitals and jails may ask for it.</li>
      <li>Stay at home if you are ill, and tell us about any health problem we should know of.</li>
    </ul>
  </>],
  ['respect', 'Treat everyone with respect', <>
    <p>People often come to us at a hard time in their lives. Greet them, listen, and help without judging.</p>
    <ul>
      <li>Help everyone in the same way, whatever their religion, caste, language, gender or means.</li>
      <li>Do not promote a party, a religion or a business at our events.</li>
      <li>Do not ask for or accept money or gifts from the people we help.</li>
      <li>Keep to yourself what people tell you about their health or family.</li>
    </ul>
  </>],
  ['children', 'Around children', <>
    <p>Every child must be safe with us.</p>
    <ul>
      <li>Never be alone with a child. Stay where other adults can see you.</li>
      <li>Do not exchange phone numbers or messages with a child, or meet one outside our events.</li>
      <li>If you are under 18, come with a parent, guardian or teacher.</li>
      <li>If you are worried about a child, tell your coordinator at once. You can also call Childline on 1098, free of charge, day or night.</li>
    </ul>
  </>],
  ['photos', 'Taking and sharing photos', <>
    <ul>
      <li>Ask before you take someone’s photo. For a child, ask a parent or guardian.</li>
      <li>Do not photograph people at a moment they would not want others to see.</li>
      <li>Do not post names, addresses or health details.</li>
    </ul>
    <p>If you are in one of our photos and want it taken down, <a href={`${PAGE.contact}#general`}>write to us</a> and we will remove it.</p>
  </>],
  ['giving', 'Giving safely', <>
    <ul>
      <li>Give through our <a href={PAGE.give}>Ways to give</a> page, or ask our team how to pay.</li>
      <li>Never tell anyone your card PIN, password or one-time code (OTP), even if they say they are from Change NGO.</li>
      <li>If someone asks for money in our name and you are not sure, call <Tel /> before you pay.</li>
      <li>Giving clothes, books or food? Ask us first what is needed, and give things you would be glad to receive.</li>
    </ul>
  </>],
  ['fundraising', 'Raising money for us', <p>We are glad when people raise money for a cause. Please <a href={`${PAGE.contact}#fundraise`}>talk to us</a> before you start, so that we can agree on the cause, the dates and the use of our name and logo. Tell your donors clearly what their money is for, and send us the full amount.</p>],
  ['concern', 'If something is not right', <>
    <p>Did you see something unsafe, unfair or dishonest? Please tell us, even if it is about one of our own team. Write to <a href="mailto:info@change.ngo">info@change.ngo</a> or call <Tel />.</p>
    <p>In an emergency, call 112 first.</p>
  </>],
]

export default function Guidelines() {
  return <Doc here="Guidelines" title="How we" mark="work together" lede="Simple rules for volunteers, visitors and donors, so that everyone we meet is safe and treated with respect." parts={PARTS} />
}
