export interface Chapter {
  id: string
  title: string
  group?: string
  content: string[]
  tip?: string
  takeaways?: string[]
}

export interface Module {
  id: string
  title: string
  description: string
  chapters: Chapter[]
}
