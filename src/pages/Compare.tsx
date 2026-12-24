import { FileDown } from 'lucide-react'
import { useParams } from 'react-router'
import Comparison from '../components/Comparison'
import { Button, ErrorNote, Loading, PageTitle } from '../components/ui'
import { useLoad } from '../hooks/useLoad'
import { getProperty } from '../lib/api'
import { printPage } from '../lib/photos'

export default function Compare() {
  const { id = '' } = useParams()
  const { data, error } = useLoad(() => getProperty(id), id)

  if (error) return <ErrorNote>{error}</ErrorNote>
  if (!data) return <Loading />

  return (
    <>
      <PageTitle title="Before and after" back={{ to: `/properties/${id}`, label: data.nickname }}>
        {data.nickname}, {data.address}.
      </PageTitle>
      <div className="no-print mb-8">
        <Button kind="secondary" onClick={printPage}>
          <FileDown className="size-5" aria-hidden /> Save as PDF
        </Button>
      </div>
      <Comparison rooms={data.rooms} before={data.moveIn?.entries ?? []} after={data.moveOut?.entries ?? []} />
    </>
  )
}
