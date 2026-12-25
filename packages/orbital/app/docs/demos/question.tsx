'use client'

import { OPTIONS } from '../../../content/release'
import { Question } from '../../../kit/ax/Question'

export default function Demo() {
  return (
    <Question
      by="Writer"
      ask="Which part of the kit is free?"
      because="The notes have to say it, and I found two answers in the files."
      options={OPTIONS}
      prefers={{ option: 'approval', why: 'it is the one people ask about.' }}
      onReply={(reply) => console.info('Send it to the agent', reply)}
    />
  )
}
