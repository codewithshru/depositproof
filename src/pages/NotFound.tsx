import { Link } from 'react-router'
import { buttonClass, PageTitle } from '../components/ui'

export default function NotFound() {
  return (
    <>
      <PageTitle title="Page not found">That address does not lead anywhere.</PageTitle>
      <Link to="/" className={buttonClass()}>Go home</Link>
    </>
  )
}
