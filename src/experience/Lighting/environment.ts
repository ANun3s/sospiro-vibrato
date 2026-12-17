import { BackSide, BoxGeometry, Color, DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, Scene, SphereGeometry, type WebGLRenderer } from 'three'

/** Estúdio virtual: softboxes altas e estreitas, que desenham as faixas verticais do metal. */
export function studioEnvironment(gl: WebGLRenderer) {
  const s = new Scene(), trash: { dispose(): void }[] = []
  const add = (g: any, m: MeshBasicMaterial) => { const o = new Mesh(g, m); s.add(o); trash.push(g, m); return o }
  add(new SphereGeometry(20, 24, 16), new MeshBasicMaterial({ color: '#0a120d', side: BackSide }))
  const box = (x: number, y: number, z: number, w: number, h: number, c: string, i: number) => {
    const o = add(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i), side: DoubleSide }))
    o.position.set(x, y, z); o.lookAt(0, 0, 0)
  }
  box(-7, 2, 6, 2.4, 11, '#fff0d4', 9) // principal
  box(7.5, 1, 4.5, 1.3, 10, '#ffe2b0', 6) // recorte direito
  box(1.8, 1.5, 10, 4.6, 7, '#fbeed2', 2.1) // frontal suave
  box(0, 10, 0, 9, 5, '#fff6e4', 3.2) // teto
  box(-8, 0, -7, 4, 9, '#4f7a5c', 0.5) // contraluz esmeralda
  box(8, 2, -7, 3, 9, '#e1b878', 3.4) // contraluz dourada
  box(0, -9, 2, 14, 10, '#0c2419', 0.9) // chão
  // bandeiras pretas: dão contraste às faixas
  for (const [x, z] of [[-4.6, 8.4], [5.4, 7.6]]) add(new BoxGeometry(0.5, 14, 0.5), new MeshBasicMaterial({ color: '#000' })).position.set(x, 0, z)
  const p = new PMREMGenerator(gl), rt = p.fromScene(s, 0.012, 0.1, 60)
  p.dispose(); trash.forEach((d) => d.dispose())
  return rt
}
