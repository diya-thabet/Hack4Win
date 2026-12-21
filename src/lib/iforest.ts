// Isolation Forest (Liu, Ting, Zhou 2008): an unusual point is isolated by
// fewer random cuts than a normal one. Trained only on the patient's normal days.
type Node = { size: number } | { dim: number; cut: number; left: Node; right: Node };

// Average path length of an unsuccessful search in a binary tree of n points.
const c = (n: number) => (n <= 1 ? 0 : 2 * (Math.log(n - 1) + 0.5772156649) - (2 * (n - 1)) / n);

function build(points: number[][], depth: number, limit: number, random: () => number): Node {
  if (depth >= limit || points.length <= 1) return { size: points.length };
  const dim = Math.floor(random() * points[0].length);
  const values = points.map((p) => p[dim]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (min === max) return { size: points.length };
  const cut = min + random() * (max - min);
  return {
    dim,
    cut,
    left: build(points.filter((p) => p[dim] < cut), depth + 1, limit, random),
    right: build(points.filter((p) => p[dim] >= cut), depth + 1, limit, random),
  };
}

function pathLength(node: Node, point: number[], depth: number): number {
  if ("size" in node) return depth + c(node.size);
  return pathLength(point[node.dim] < node.cut ? node.left : node.right, point, depth + 1);
}

/** Returns a scorer: near 0.5 or below is usual, closer to 1 is unusual. */
export function trainForest(data: number[][], random: () => number, trees = 100, sample = 128) {
  const size = Math.min(sample, data.length);
  const limit = Math.ceil(Math.log2(size));
  const forest = Array.from({ length: trees }, () => {
    const picked = Array.from({ length: size }, () => data[Math.floor(random() * data.length)]);
    return build(picked, 0, limit, random);
  });
  return (point: number[]) => {
    const mean = forest.reduce((sum, tree) => sum + pathLength(tree, point, 0), 0) / trees;
    return 2 ** (-mean / c(size));
  };
}
