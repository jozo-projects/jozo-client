const tau = Math.PI * 2;
function fusion(ctx: CanvasRenderingContext2D, ms: number) {
  const q = (ms / 3000 + 0.5) % 1,
    p = Math.pow((1 + Math.cos(q * tau)) / 2, 6),
    r = 138 + 5 * p;
  ctx.clearRect(-320, -320, 640, 640);
  function glow(x: number, y: number, r: number, stops: [number, string][]) {
    let g = ctx.createRadialGradient(x, y, 0, x, y, r);
    for (let [t, c] of stops) g.addColorStop(t, c);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fill();
  }
  glow(0, 0, 312, [
    [0, "#ff2600"],
    [0.43, "#ff3116"],
    [0.5, "#ff290bc0"],
    [0.66, "#ff10103d"],
    [1, "#fa0d0000"],
  ]);
  ctx.lineWidth = 2;
  ctx.strokeStyle = `rgba(255,157,83,${0.7 * (1 - q) ** 3})`;
  ctx.beginPath();
  ctx.arc(0, 0, r + 148 * q, 0, tau);
  ctx.stroke();
  for (let i = 0; i < 85; i++) {
    let t = (q + i * 0.618) % 1,
      a = i * 2.4 + (ms * tau) / 18000,
      d = r + (15 + 95 * p) * t;
    ctx.globalAlpha = (1 - t) * 0.87;
    glow(d * Math.cos(a), d * Math.sin(a), 4 + 7 * (1 - t), [
      [0, "#fffccc"],
      [0.22, "#ffb751"],
      [1, "#ff300000"],
    ]);
  }
  ctx.globalAlpha = 1;
  glow(0, 0, r, [
    [0, "#460713"],
    [0.55, "#650411"],
    [0.8, "#b50d12"],
    [0.94, "#ff4720"],
    [0.985, "#ffdda4"],
    [1, "#ff7333"],
  ]);
  for (let j = 0; j < 4; j++) {
    ctx.beginPath();
    for (let i = 0; i <= 240; i++) {
      let a = (i / 240) * tau,
        d =
          r +
          3 +
          6 * Math.sin(a * 7 + q * tau + j) +
          4 * Math.cos(a * 12 - q * tau + j * 3) +
          2 * Math.sin(a * 37 + q * tau);
      ctx.lineTo(d * Math.cos(a), d * Math.sin(a));
    }
    ctx.strokeStyle = ["#ffdf99bf", "#ff8f5ea6", "#ffbe79a3", "#fff3c799"][j];
    ctx.stroke();
  }
}

// The cards share a plane; only the two decorative rings precess.
export function mountOrbit(
  stage: HTMLElement,
  onChange: (index: number) => void,
) {
  const cards = Array.from(stage.querySelectorAll("button")),
    rings = Array.from(stage.querySelectorAll("i")),
    particles = Array.from(stage.querySelectorAll("b")),
    nucleus = stage.querySelector("span")!;
  const ctx = stage.querySelector("canvas")!.getContext("2d");
  ctx?.setTransform(1, 0, 0, 1, 320, 320);
  let w = stage.clientWidth,
    elapsed = 1500,
    previous = -1,
    frame = 0,
    last = 0,
    visible = false,
    paused = true;
  function place(a: number, r: number, roll: number, pitch: number) {
    let x = r * w * Math.sin(a),
      z = r * w * Math.cos(a),
      y = z * Math.sin(pitch);
    return `translate3d(${x * Math.cos(roll) - y * Math.sin(roll)}px,${x * Math.sin(roll) + y * Math.cos(roll)}px,${z * Math.cos(pitch)}px)`;
  }

  function paint() {
    const u = elapsed / 3000,
      phase = ((u - 0.5) * tau) / 6,
      pitch = 0.83,
      roll = -0.025,
      index = Math.floor(u) % 6;
    if (index !== previous) {
      previous = index;
      onChange(index);
    }
    if (ctx) fusion(ctx, elapsed);
    cards.forEach((c, i) => {
      let a = (i * tau) / 6 - phase,
        z = Math.cos(a),
        x = Math.sin(a);
      c.style.transform =
        place(a, 0.395, roll, pitch) +
        ` rotateY(${-x * 35}deg) rotateX(${7 * Math.cos(a * 2)}deg) rotateZ(${x * 5}deg)`;
      c.style.setProperty("--glint", `${155 * x}%`);
      c.style.filter = `brightness(${0.85 + 0.2 * z})`;
      c.style.boxShadow = `${x * 3}px 2px 0 #ae4740,0 10px 20px #16030c77,0 0 25px rgba(255,46,26,${Math.max(0, z) ** 6 * 0.58})`;
    });
    rings.forEach((c, j) => {
      const sign = j === 1 ? 1 : -1,
        r = j ? roll + sign * 0.68 + 0.15 * Math.sin(phase) : roll,
        p = j ? 0.29 + sign * 0.14 * Math.cos(phase) : pitch;
      c.style.transform = `rotateZ(${r}rad) rotateX(${Math.PI / 2 - p}rad)`;
      for (let n = 0; n < 3; n++)
        particles[3 * j + n].style.transform = place(
          (n * tau) / 3 + phase * (j === 1 ? 2 : -2) + j * 0.8,
          j ? 0.375 : 0.395,
          r,
          p,
        );
    });
    nucleus.style.transform = `rotateY(${Math.sin(phase * 2) * 8}deg) rotateX(${Math.cos(phase) * 8}deg)`;
  }
  function tick(now: number) {
    if (!last || now - last >= 1000 / 40) {
      if (last) elapsed = (elapsed + Math.min(100, now - last)) % 18000;
      last = now;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (visible && !paused && !document.hidden)
      frame = requestAnimationFrame(tick);
  }
  const size = new ResizeObserver(() => {
    w = stage.clientWidth;
    stage.style.perspective = `${w * 1.5}px`;
    paint();
  });
  size.observe(stage);
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  view.observe(stage);
  document.addEventListener("visibilitychange", sync);
  paint();
  stage.dataset.ready = "true";
  return {
    pause(value: boolean) {
      paused = value;
      sync();
    },
    step(delta: number) {
      elapsed = (((previous + delta + 6) % 6) + 0.5) * 3000;
      paint();
    },
    dispose() {
      cancelAnimationFrame(frame);
      view.disconnect();
      size.disconnect();
      document.removeEventListener("visibilitychange", sync);
    },
  };
}
