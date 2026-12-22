import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { weld, meshopt, dedup, simplify } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";

const [src, out, ...names] = process.argv.slice(2);
await MeshoptDecoder.ready; await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
for (const n of names) {
  const doc = await io.read(`${src}/${n}.glb`);
  for (const node of doc.getRoot().listNodes()) {
    node.setExtras({ pivot: node.getTranslation() });
    if (node.getName().startsWith('label_')) {
      const pr = node.getMesh().listPrimitives()[0], P = pr.getAttribute('POSITION'), U = pr.getAttribute('TEXCOORD_0'), lo = P.getMin([]), hi = P.getMax([]), v = [];
      for (let i = 0; i < P.getCount(); i++) { P.getElement(i, v); U.setElement(i, [(v[0] - lo[0]) / (hi[0] - lo[0]), 1 - (v[1] - lo[1]) / (hi[1] - lo[1])]); }
    }
  }
  await doc.transform(weld(), dedup(), meshopt({ encoder: MeshoptEncoder, level: "medium", quantizePosition: 14, quantizeTexcoord: 12, quantizeNormal: 8 }));
  await io.write(`${out}/${n}.glb`, doc);
}
