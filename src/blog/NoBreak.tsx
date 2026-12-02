import { Fragment } from 'react'

/** Keeps "e-CF" in one piece inside a title: the browser would otherwise break the line at its hyphen. */
export default function NoBreak({ text }: { text: string }) {
  return (
    <>
      {text.split(/(e-CF)/g).map((part, i) =>
        part === 'e-CF' ? <span key={i} className="nw">e-CF</span> : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  )
}
