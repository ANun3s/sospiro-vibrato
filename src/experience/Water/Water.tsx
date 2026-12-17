import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Color, HalfFloatType, Matrix4, Mesh, Object3D, PerspectiveCamera, ShaderMaterial, Vector3, WebGLRenderTarget } from 'three'
import { NOISE } from '../Shaders/noise'
import { time } from '../Materials/materials'
import { state } from '../Scene/director'
import { OUT, WATER_Y } from '../Scene/Atmosphere'
import { live, smooth } from '../../utils/live'

const dir = new Vector3(), bias = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)

/** Superfície de água escura: reflexo planar real, distorcido por anéis concêntricos e ruído. */
export function Water({ size }: { size: number }) {
  const ref = useRef<Mesh>(null)
  const { rt, cam, mat, tm } = useMemo(() => {
    const rt = new WebGLRenderTarget(size, size, { type: HalfFloatType, samples: 0 }), tm = new Matrix4()
    const mat = new ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uT: time, uMap: { value: rt.texture }, uM: { value: tm }, uO: { value: 0 }, uW: { value: 0 }, uGlow: { value: new Color() }, uRim: { value: new Color() }, uI: { value: 1 } },
      vertexShader: 'uniform mat4 uM;varying vec4 vP;varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vP=uM*w;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: `uniform sampler2D uMap;uniform float uT,uO,uW,uI;uniform vec3 uGlow,uRim;varying vec4 vP;varying vec3 vW;${NOISE}
        float H(vec2 q){float r=length(q);float e=exp(-r*.30)*smoothstep(.15,.9,r);
          return (sin(r*8.5-uT*1.7)*.6+sin(r*13.-uT*2.3+1.)*.28)*e*uW+(n3(vec3(q*1.6,uT*.22))-.5)*.5+(n3(vec3(q*vec2(4.5,7.),uT*.35))-.5)*.16;}
        void main(){vec2 q=vW.xz;float e=.03;float h=H(q);vec2 g=vec2(H(q+vec2(e,0.))-h,H(q+vec2(0.,e))-h)/e;
          vec3 n=normalize(vec3(-g.x*.10,1.,-g.y*.10)),v=normalize(cameraPosition-vW);float f=.10+.90*pow(1.-max(dot(n,v),0.),3.2);
          vec2 uv=vP.xy/vP.w+n.xz*vec2(.30,.55);vec3 c=texture2D(uMap,uv).rgb;
          c+=texture2D(uMap,uv+vec2(0.,.006)).rgb+texture2D(uMap,uv-vec2(0.,.006)).rgb;c/=3.;
          float r=length(q);vec3 o=uGlow*.012+c*f*.92;
          vec3 l=normalize(vec3(-.12,.35,-1.));float sp=pow(max(dot(reflect(-v,n),l),0.),90.);
          o+=uRim*sp*.30*exp(-r*.22)+uGlow*uI*.20*f*exp(-pow(q.x/3.6,2.))*smoothstep(3.,-9.,q.y);
          float a=uO*smoothstep(17.,5.,r);gl_FragColor=vec4(o,a);${OUT}}`,
    })
    return { rt, mat, tm, cam: new PerspectiveCamera() }
  }, [size])
  useEffect(() => () => { rt.dispose(); mat.dispose() }, [rt, mat])

  const hiddenList = useRef<Object3D[]>([])
  useFrame(({ gl, scene, camera }) => {
    const m = ref.current!, u = mat.uniforms, o = state.water * smooth(live.intro * 1.4), c = camera as PerspectiveCamera
    m.visible = o > 0.01; if (!m.visible) return
    u.uO.value = o; u.uW.value = state.wave * (live.reduced ? 0.25 : 1); u.uGlow.value.copy(state.glow); u.uRim.value.copy(state.rimC); u.uI.value = state.glowI
    // câmara espelhada no plano da água
    c.getWorldDirection(dir)
    cam.position.set(c.position.x, 2 * WATER_Y - c.position.y, c.position.z)
    cam.up.set(0, -1, 0); cam.lookAt(cam.position.x + dir.x, cam.position.y - dir.y, cam.position.z + dir.z); cam.updateMatrixWorld()
    cam.projectionMatrix.copy(c.projectionMatrix); cam.projectionMatrix.elements[8] *= -1; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
    tm.copy(bias).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse)
    const list = hiddenList.current; list.length = 0
    scene.traverse((x) => { if (x.userData.noReflect && x.visible) { x.visible = false; list.push(x) } })
    const prev = gl.getRenderTarget(), sh = gl.shadowMap.autoUpdate
    gl.shadowMap.autoUpdate = false; gl.setRenderTarget(rt); gl.setClearColor(0x000000, 1); gl.clear(); gl.render(scene, cam); gl.setRenderTarget(prev); gl.shadowMap.autoUpdate = sh
    for (const x of list) x.visible = true
  }, -1)
  return <mesh ref={ref} material={mat} rotation-x={-Math.PI / 2} position-y={WATER_Y} renderOrder={-20} userData={{ noReflect: true }}><planeGeometry args={[40, 40]} /></mesh>
}
