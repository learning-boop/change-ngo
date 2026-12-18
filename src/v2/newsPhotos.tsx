/* The photographs in the Latest news section. They illustrate the stories; they were not taken at Change NGO's events.
   Their licences ask for credits: NewsCredits goes in the footer, and each opened story names its photographer.
   When a story gets Change NGO's own photo, take its entry out of here. */
type Photo = { what: string; by: string; file: string; lic: string; url: string }
export const NEWS_PHOTOS: Record<string, Photo> = {
  'news-photo-education': { what: 'Girls in a computer class, Gujarat', by: 'Yann', file: 'Computer_education_girls_Gujarat.jpg', lic: 'CC BY-SA 3.0', url: 'https://creativecommons.org/licenses/by-sa/3.0/' },
  'news-photo-health': { what: 'Blood pressure check at a health camp, Howrah', by: 'Biswarup Ganguly', file: 'Blood_Pressure_Check_-_Howrah_-_2015-04-12_7660.JPG', lic: 'CC BY 3.0', url: 'https://creativecommons.org/licenses/by/3.0/' },
  'news-photo-trees': { what: 'Women and a young girl planting a tree', by: 'McKay Savage', file: 'India_-_Kids_-_Planting_trees_for_her_future_(4040009491).jpg', lic: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0/' },
  'news-photo-classroom': { what: 'A classroom in Nelavoy, Andhra Pradesh', by: 'Immanuel Giel', file: 'Indo-German_School,_Nelavoy_23.jpg', lic: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
}
const page = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`

/** Under an opened story. */
export function PhotoBy({ name }: { name: string }) {
  const p = NEWS_PHOTOS[name]
  if (!p) return null
  return <p className="by">Photo for illustration: <a href={page(p.file)} target="_blank" rel="noopener noreferrer">{p.what}</a>, by {p.by} (<a href={p.url} target="_blank" rel="noopener noreferrer">{p.lic}</a>)</p>
}

export function NewsCredits() {
  const all = Object.values(NEWS_PHOTOS)
  return (
    <p>
      The photographs in “Latest news”, cropped to fit:{' '}
      {all.map((p, i) => (
        <span key={p.file}><a href={page(p.file)} target="_blank" rel="noopener noreferrer">{p.what}</a> by {p.by} (<a href={p.url} target="_blank" rel="noopener noreferrer">{p.lic}</a>){i < all.length - 1 ? ', ' : '.'}</span>
      ))}
    </p>
  )
}
