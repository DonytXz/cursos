const GIST_FILENAME = 'learntrack-data.json'

/**
 * Fetch all gists for the user and look for `learntrack-data.json`.
 * If found, returns the gist ID and data.
 * If not found, creates a new private gist.
 */
export async function findOrCreateGist(token, localSyllabi) {
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  }

  // 1. Check existing gists
  const listRes = await fetch('https://api.github.com/gists?per_page=100', { headers })
  if (!listRes.ok) {
    if (listRes.status === 401) throw new Error('Invalid GitHub token. Please check your token permissions.')
    throw new Error(`GitHub API error: ${listRes.statusText}`)
  }
  const gists = await listRes.json()
  const existingGist = gists.find((g) => g.files && g.files[GIST_FILENAME])

  if (existingGist) {
    // Fetch full gist content if truncated
    const getRes = await fetch(`https://api.github.com/gists/${existingGist.id}`, { headers })
    if (getRes.ok) {
      const fullGist = await getRes.json()
      const content = fullGist.files[GIST_FILENAME]?.content
      let remoteData = null
      if (content) {
        try {
          remoteData = JSON.parse(content)
        } catch {
          // invalid json in gist
        }
      }
      return { gistId: existingGist.id, remoteData, gistUrl: existingGist.html_url }
    }
  }

  // 2. Create new private Gist
  const createPayload = {
    description: 'LearnTrack — LinkedIn Learning Syllabi Data Backup',
    public: false,
    files: {
      [GIST_FILENAME]: {
        content: JSON.stringify({ syllabi: localSyllabi, updatedAt: new Date().toISOString() }, null, 2),
      },
    },
  }

  const createRes = await fetch('https://api.github.com/gists', {
    method: 'POST',
    headers,
    body: JSON.stringify(createPayload),
  })

  if (!createRes.ok) {
    throw new Error(`Failed to create private Gist: ${createRes.statusText}`)
  }

  const newGist = await createRes.json()
  return { gistId: newGist.id, remoteData: { syllabi: localSyllabi }, gistUrl: newGist.html_url }
}

/**
 * Update existing Gist with current local syllabi data.
 */
export async function pushToGist(token, gistId, syllabiData) {
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  }

  const payload = {
    files: {
      [GIST_FILENAME]: {
        content: JSON.stringify({ syllabi: syllabiData, updatedAt: new Date().toISOString() }, null, 2),
      },
    },
  }

  const res = await fetch(`https://api.github.com/gists/${gistId}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    throw new Error(`Failed to push to Gist: ${res.statusText}`)
  }

  return await res.json()
}

/**
 * Fetch raw syllabi data from existing Gist.
 */
export async function pullFromGist(token, gistId) {
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
  }

  const res = await fetch(`https://api.github.com/gists/${gistId}`, { headers })
  if (!res.ok) {
    throw new Error(`Failed to pull from Gist: ${res.statusText}`)
  }

  const gist = await res.json()
  const content = gist.files[GIST_FILENAME]?.content
  if (!content) throw new Error(`File ${GIST_FILENAME} not found in Gist.`)

  const parsed = JSON.parse(content)
  return parsed.syllabi ?? parsed
}
