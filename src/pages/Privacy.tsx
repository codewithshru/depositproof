import { PageTitle } from '../components/ui'

const sections = [
  ['What we store', 'Your Google account email and name for sign-in, the property details you type, your photos, tags and notes, and the answers a landlord sends.'],
  ['Where it is stored', 'In a Supabase database and private file storage. The website itself is served by Cloudflare.'],
  ['Who can see it', 'You, and anyone who has a share link you created, for that one report. You can turn a link off at any time. The people who run this site can access the database.'],
  ['Photo details', 'Photos are resized on your phone before upload, which removes hidden details such as location.'],
  ['Deleting', 'Deleting a property removes its details, photos and reports, including the landlord answers. Downloaded PDFs stay with whoever saved them.'],
]

export default function Privacy() {
  return (
    <>
      <PageTitle title="Privacy">Plain answers about your data.</PageTitle>
      <div className="max-w-xl space-y-6">
        {sections.map(([title, text]) => (
          <section key={title} className="space-y-2">
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="text-muted">{text}</p>
          </section>
        ))}
      </div>
    </>
  )
}
