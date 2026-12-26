import type { SourceId } from '../content/sources'
import type { Spawn } from '../world/types'

// DOCUMENTED CONTENT about a real photograph. A note says what can be seen in
// it and what the model does instead. It names nobody and explains nothing.

type Box = readonly [left: number, top: number, right: number, bottom: number]

/** Something in a photograph that the model leaves out. Boxes are shares of its width and height. */
export interface Omission {
  readonly id: string
  readonly name: string
  readonly note: string
  readonly at: readonly Box[]
}

export const MATCH: { readonly picture: SourceId; readonly start: Spawn; readonly omissions: readonly Omission[] } = {
  picture: 'C-12',
  start: { x: 13, z: 17.5, yaw: 0.62 },
  omissions: [
    {
      id: 'figure',
      name: 'The figure on the roofline',
      note: 'A pale figure stands on the parapet. The model has a plain block there. Two photographs of 17 July 2016 show the figure more closely.',
      at: [[0.582, 0.02, 0.612, 0.09]],
    },
    {
      id: 'people',
      name: 'The people',
      note: 'People stand and walk in the street. The model shows nobody, because the records used here do not say who they were.',
      at: [
        [0.026, 0.59, 0.086, 0.87],
        [0.73, 0.61, 0.83, 0.89],
        [0.92, 0.63, 0.995, 0.86],
      ],
    },
    {
      id: 'lettering',
      name: 'The words on the sign',
      note: 'The yellow sign reads “Welcome to Lagos Island Local Government”. The model has the sign but leaves it blank, as it does every sign and banner.',
      at: [[0.205, 0.41, 0.29, 0.56]],
    },
    {
      id: 'wires',
      name: 'The wires',
      note: 'Wires cross the left of the front, and a thick coil of cable hangs by the first balcony. The model has one bare pole.',
      at: [
        [0.16, 0.34, 0.215, 0.44],
        [0.17, 0.17, 0.25, 0.27],
      ],
    },
    {
      id: 'capitals',
      name: 'The carved tops of the columns',
      note: 'Leaves are carved round the tops of the flat columns. The model has plain blocks. Two photographs of 17 July 2016 show the carving more closely.',
      at: [
        [0.085, 0.135, 0.12, 0.19],
        [0.25, 0.145, 0.285, 0.2],
        [0.413, 0.17, 0.445, 0.22],
        [0.573, 0.185, 0.605, 0.24],
        [0.695, 0.2, 0.73, 0.245],
        [0.82, 0.21, 0.852, 0.26],
        [0.936, 0.225, 0.967, 0.275],
      ],
    },
  ],
}
