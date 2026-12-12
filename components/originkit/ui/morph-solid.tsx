"use client";

import { Button } from "@/components/ui/button";
import { useEffect, useRef, useState } from "react";
import { RotateCw } from "lucide-react";
import { createSoftwareSolid } from "./morph-solid-software";
import { productShader, vertexShader } from "./morph-solid-shader";

export type SolidForm = "headphones" | "speaker" | "study";

const forms = { headphones: 0, speaker: 1, study: 2 };
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));
const ease = (p: number) => p * p * (3 - 2 * p);

function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  if (!program) return null;

  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, productShader],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    const compiled = gl.getShaderParameter(shader, gl.COMPILE_STATUS);
    if (compiled) gl.attachShader(program, shader);
    gl.deleteShader(shader);
    if (!compiled) {
      gl.deleteProgram(program);
      return null;
    }
  }

  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  gl.deleteProgram(program);
  return null;
}

export default function MorphSolid({
  form,
  name,
  hero = false,
}: {
  form: SolidForm;
  name: string;
  hero?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const turn = useRef(0);
  const [renderer, setRenderer] = useState<"webgl" | "canvas" | null>(null);
  const [useSoftware, setUseSoftware] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const parent = canvas.parentElement!;
    const chapter = canvas.closest("[data-scene-chapter]") ?? parent;
    const gl = useSoftware
      ? null
      : canvas.getContext("webgl", {
          alpha: true,
          antialias: false,
          depth: false,
          powerPreference: "low-power",
        });
    const program = gl && createProgram(gl);
    const quad = program ? gl?.createBuffer() : null;
    if (gl && (!program || !quad)) {
      if (program) gl.deleteProgram(program);
      const fallback = requestAnimationFrame(() => setUseSoftware(true));
      return () => cancelAnimationFrame(fallback);
    }

    const software = !gl ? createSoftwareSolid(canvas, form) : null;
    if (!gl && !software) return;
    if (gl && program && quad) {
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW,
      );
      const position = gl.getAttribLocation(program, "aPosition");
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(gl.getUniformLocation(program, "uForm"), forms[form]);
    }
    const resolution = gl && program && gl.getUniformLocation(program, "uResolution");
    const origin = gl && program && gl.getUniformLocation(program, "uPosition");
    const rotation = gl && program && gl.getUniformLocation(program, "uRotation");
    const zoom = gl && program && gl.getUniformLocation(program, "uZoom");
    let zoomValue = 1;

    let visible = false;
    let lost = false;
    let rendered = false;
    let frame = 0;
    let previous = 0;
    let clock = 0;
    let scroll = hero ? 0 : 0.48;
    let width = 1;
    let height = 1;
    let entrance = 0;
    let activePointer: { id: number; x: number } | null = null;
    let pointerX = 0;
    let pointerY = 0;
    let yaw = form === "headphones" ? -0.66 : -0.42;
    let pitch = 0;

    function measure() {
      if (!canvas) return;
      width = Math.max(1, parent.clientWidth);
      height = Math.max(1, parent.clientHeight);
      const pixelScale = Math.min(1, Math.sqrt(305000 / (width * height)));
      canvas.width = Math.max(1, Math.round(width * pixelScale));
      canvas.height = Math.max(1, Math.round(height * pixelScale));
      zoomValue = Math.min(hero ? 0.88 : 0.95, (width / height) * (hero ? 0.78 : 0.91));
      gl?.viewport(0, 0, canvas.width, canvas.height);
      gl?.uniform2f(resolution, canvas.width, canvas.height);
      gl?.uniform1f(zoom, zoomValue);
    }

    function updateScroll() {
      if (!visible) return;
      const bounds = chapter.getBoundingClientRect();
      scroll = hero
        ? clamp(-bounds.top / Math.max(bounds.height * 0.85, 1), 0, 1)
        : clamp((window.innerHeight - bounds.top) / (window.innerHeight + bounds.height), 0, 1);
    }

    function draw(now: number) {
      frame = 0;
      if (!visible || lost || document.hidden) return;
      frame = requestAnimationFrame(draw);
      if (previous && now - previous < 31) return;
      const dt = previous ? Math.min((now - previous) / 1000, 0.06) : 0.016;
      previous = now;
      clock += dt;
      entrance = Math.min(1, entrance + dt / 0.86);
      const travel = hero
        ? ease(scroll) * 1.24 - (1 - ease(entrance)) * (width < 560 ? 0.26 : 0.32)
        : (ease(scroll) - 0.5) * 1.36;
      const portrait = width < 560 ? 0.66 : 1;
      const baseYaw = form === "headphones" ? -0.66 : -0.42;
      yaw += (baseYaw - scroll * 0.72 + pointerX * 0.25 + turn.current - yaw) * Math.min(1, dt * 6);
      pitch += (0.13 + pointerY * 0.2 - pitch) * Math.min(1, dt * 6);
      const x =
        travel * portrait +
        Math.sin(clock * 0.67) * 0.047 +
        (hero && width >= 420 && width < 570 ? 0.14 : 0);
      const y = Math.sin(clock * 1.12) * 0.036 + scroll * 0.06;
      const facing = yaw + Math.sin(clock * 0.85) * 0.1;
      const roll = -0.24 + scroll * 0.24;
      if (gl) {
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(origin, x, y);
        gl.uniform3f(rotation, pitch, facing, roll);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else {
        software?.({ x, y, pitch, yaw: facing, roll, zoom: zoomValue });
      }
      if (!rendered) {
        rendered = true;
        setRenderer(gl ? "webgl" : "canvas");
      }
    }

    function sync() {
      const shouldPlay = visible && !document.hidden && !lost;
      if (shouldPlay && !frame) {
        previous = 0;
        updateScroll();
        frame = requestAnimationFrame(draw);
      } else if (!shouldPlay && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    }

    function onMove(event: PointerEvent) {
      if (activePointer?.id === event.pointerId) {
        turn.current = (turn.current + (event.clientX - activePointer.x) * 0.013) % (Math.PI * 2);
        activePointer.x = event.clientX;
      } else if (event.pointerType === "mouse") {
        const rect = parent.getBoundingClientRect();
        pointerX = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
        pointerY = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
      }
    }
    function onDown(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0) return;
      activePointer = { id: event.pointerId, x: event.clientX };
      canvas?.setPointerCapture(event.pointerId);
    }
    function onUp() {
      activePointer = null;
    }
    function onLeave() {
      pointerX = 0;
      pointerY = 0;
    }
    function onLost() {
      lost = true;
      setRenderer(null);
      setUseSoftware(true);
      sync();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const resize = new ResizeObserver(measure);
    measure();
    resize.observe(parent);
    observer.observe(parent);
    window.addEventListener("scroll", updateScroll, { passive: true });
    document.addEventListener("visibilitychange", sync);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("lostpointercapture", onUp);
    canvas.addEventListener("webglcontextlost", onLost);
    return () => {
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateScroll);
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("lostpointercapture", onUp);
      canvas.removeEventListener("webglcontextlost", onLost);
      if (gl && quad) gl.deleteBuffer(quad);
      if (gl && program) gl.deleteProgram(program);
    };
  }, [form, hero, useSoftware]);

  return (
    <div
      className="absolute inset-0 [&[data-ready=true]_canvas]:opacity-100"
      data-ready={renderer !== null}
      data-renderer={renderer ?? undefined}
    >
      <canvas
        className="block size-full cursor-grab touch-pan-y opacity-0 motion-safe:transition-opacity motion-safe:duration-300 active:cursor-grabbing"
        key={String(useSoftware)}
        ref={ref}
        aria-hidden="true"
      />
      {renderer && (
        <Button
          variant="outline"
          type="button"
          className="absolute bottom-3 left-[6%] min-h-11 text-xs dark:bg-card"
          aria-label={`Rotate ${name} model`}
          onClick={() => {
            turn.current = (turn.current + Math.PI / 3) % (Math.PI * 2);
          }}
        >
          <RotateCw size={14} aria-hidden="true" /> <span>Rotate 3D study</span>
        </Button>
      )}
    </div>
  );
}
