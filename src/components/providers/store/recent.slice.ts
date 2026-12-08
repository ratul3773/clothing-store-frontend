import { createSlice, type Action } from './createSlice'

const recent = createSlice({
  name: 'recent',
  initialState: { ids: [] as string[] },
  reducers: {
    pushRecent: (s, { payload }: Action<string>) => ({ ...s, ids: [payload, ...s.ids.filter((x) => x !== payload)].slice(0, 8) }),
  },
})
export default recent
