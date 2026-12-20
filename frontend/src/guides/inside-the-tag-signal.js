export default {
  slug: "inside-the-tag-signal",
  title: "Inside the tag signal: cast, crew, keywords and why rare tags matter",
  description: "How DualLens turns genres, cast, crew and keywords into a searchable tag signal, why rare tags count for more, and how to pick tag chips that improve results.",
  published: "2026-12-20",
  intro: [
    "The tag signal is the half of DualLens that ignores the story and looks at facts: who made a film, who is in it, where it was produced, what language it is in, and which keywords describe it. It sounds simple. Building it for more than a million films turned out to involve some careful choices, and knowing them helps you pick better tags when you search.",
  ],
  sections: [
    {
      heading: "From names to tokens",
      paragraphs: [
        "Each film’s tags are turned into tokens. Names are lowercased and stripped of spaces and punctuation, so “Clint Eastwood” becomes a single token rather than two separate words. That matters: without it, every actor named Clint and every actor named Eastwood would partly match.",
        "Tokens are also tied to their field. Action as a genre and action as a keyword are treated as different things, and so are a person credited as director and the same person credited as a writer. A match on the field you chose is a match on what you meant.",
      ],
    },
    {
      heading: "Nine fields in three groups",
      paragraphs: [
        "DualLens uses nine tag fields, processed in three groups.",
      ],
      list: [
        "Cast members, genres, spoken languages and production countries.",
        "Producers, writers and music composers.",
        "Directors and keywords.",
      ],
    },
    {
      heading: "",
      paragraphs: [
        "The grouping exists because the fields are wildly different in size. There are only 19 genres in the catalog, but around two million distinct cast tokens. A single vocabulary rule for all of them does not work. If you only keep tokens that appear in many films, most actors, writers and keywords vanish, and obscure films end up with empty tag vectors. If you keep everything, the vocabulary is dominated by actors who appear in exactly one film, which adds size without adding matches. Each group has its own rule for how common a token must be to be kept, so each field keeps the tokens that are actually useful for comparison.",
      ],
    },
    {
      heading: "Why rare tags count for more",
      paragraphs: [
        "Each film becomes a long vector with one position per token. Comparing two films with cosine similarity rewards shared tokens and normalises for how many tokens each film has, so a film with a cast of 80 does not automatically outscore one with a cast of five.",
        "In practice, common tokens contribute little to telling films apart. Hundreds of thousands of films share the Drama genre, so sharing it says little. Sharing a specific cinematographer-turned-director, a niche keyword or a character actor who appears in a dozen films says a lot. When you add tag chips, the rare, specific ones will change your results far more than the broad ones.",
      ],
    },
    {
      heading: "What happens to tags you add",
      paragraphs: [
        "Tag chips you add are converted into tokens in exactly the same way as the catalog’s tags. They form their own part of the tag query, which is combined with the tags of any anchor movies you selected.",
        "Some names are too rare to be in the fitted vocabulary at all: an actor who appears in only one or two films, for example. Rather than ignore them, DualLens looks those chips up directly in the catalog and gives films that have them an exact-match boost on the tag score. So adding a very obscure name still works, even if the main tag model has never seen it.",
        "If you pick genres in the filter panel, they are also added as genre tags. The filter decides which films are eligible, and the tag nudges ranking toward films where that genre is part of a closer overall match.",
      ],
    },
    {
      heading: "Films with few or no tags",
      paragraphs: [
        "About one in nine films in the catalog ends up with no usable tag tokens at all after processing, and many more have only a genre or two. These are mostly older and more obscure titles. Their tag score is shown as unavailable, and their ranking depends on the plot signal alone.",
        "If you search mainly with tags and the slider set heavily toward tags, these films will rarely appear. That is the main reason to keep some weight on plot even in tag-driven searches: it gives sparsely tagged films a way in.",
      ],
    },
    {
      heading: "Choosing good tag chips",
      list: [
        "Prefer specific over broad. A keyword like “lighthouse” or “boarding school” does more than a genre. Use the genre filter for broad categories instead.",
        "Use crew, not just cast. Writers, composers and producers often define a film’s feel as much as its stars, and they are less likely to appear across unrelated genres.",
        "Combine one person with one theme. A director plus a keyword finds films in that director’s orbit that also share the theme, which is often more interesting than either alone.",
        "Watch the field. If a name appears as both writer and director, choose the role you care about from the suggestions.",
        "Do not stack many broad chips. Five common genres or keywords mostly add noise and dilute the rare tags in the query.",
      ],
    },
    {
      heading: "Language and country tags",
      paragraphs: [
        "Spoken language and production country are tags, and original language is a filter. They do different jobs. The original-language filter strictly limits results to films originally made in that language. A spoken-language or production-country chip only rewards films that have it, so co-productions and multilingual films can still rank well. Use the filter when you only want one language, and the chip when you want to lean toward it.",
      ],
    },
    {
      heading: "",
      paragraphs: [
        "The tag signal is the more literal of the two DualLens signals. It will not discover that two films feel alike, but it is precise and predictable. When you know exactly which people or themes you want, it is the fastest route to them.",
      ],
    },
  ],
};
