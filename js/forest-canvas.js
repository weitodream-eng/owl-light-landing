/**
 * ForestCanvasEngine
 * Simulates realistic daytime & nighttime forest atmosphere on HTML5 Canvas:
 * - Day: sunlit pollen motes, fluttering forest butterflies, gliding distant birds, falling leaves
 * - Night: twinkling stars, occasional shooting star, glowing fireflies, nocturnal moths, drifting valley mist
 * - Events: downy owl feathers (when preening) & rustling leaf bursts (when landing/taking off)
 */
export class ForestCanvasEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.theme = "day";
    this.nightMix = 0; // 0 = full day, 1 = full night (smoothly lerped!)
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.pollen = [];
    this.leaves = [];
    this.butterflies = [];
    this.birds = [];
    this.stars = [];
    this.fireflies = [];
    this.moths = [];
    this.mistBands = [];
    this.feathers = [];
    this.shootingStar = null;
    this.nextShootingStarAt = performance.now() + 7000;

    this.lastTime = performance.now();
    this.rafId = null;

    this.resize();
    this.initEntities();
    window.addEventListener("resize", () => this.resize());
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  setTheme(theme) {
    this.theme = theme;
  }

  initEntities() {
    // Sunlit pollen motes
    this.pollen = Array.from({ length: 48 }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      r: 1.1 + Math.random() * 2.4,
      vx: 6 + Math.random() * 14,
      vy: -4 - Math.random() * 9,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.5,
    }));

    // Ambient gently drifting leaves
    this.leaves = Array.from({ length: 12 }, () => this.createAmbientLeaf(true));

    // Forest butterflies (Day)
    this.butterflies = Array.from({ length: 4 }, (_, i) => ({
      x: Math.random() * this.width,
      y: 120 + Math.random() * (this.height * 0.65),
      vx: (i % 2 === 0 ? 1 : -1) * (24 + Math.random() * 22),
      vy: 0,
      wingPhase: Math.random() * Math.PI * 2,
      wingSpeed: 10 + Math.random() * 4,
      scale: 0.72 + Math.random() * 0.42,
      hue: i % 2 === 0 ? "#F5B83D" : "#E88B3A",
      accent: i % 2 === 0 ? "#FFF4C4" : "#F8D28C",
      wanderPhase: Math.random() * Math.PI * 2,
    }));

    // Distant woodland birds gliding across upper canopy (Day)
    this.birds = Array.from({ length: 3 }, (_, i) => ({
      x: -100 - i * 320,
      y: 65 + Math.random() * 145,
      speed: 28 + Math.random() * 18,
      flapPhase: Math.random() * Math.PI * 2,
      scale: 0.55 + Math.random() * 0.35,
      dir: i === 1 ? -1 : 1,
    }));

    // Twinkling stars (Night upper canopy)
    this.stars = Array.from({ length: 82 }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * (this.height * 0.58),
      r: 0.7 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
      speed: 1.2 + Math.random() * 2.6,
    }));

    // Bioluminescent fireflies (Night mid & lower forest)
    this.fireflies = Array.from({ length: 46 }, () => ({
      x: Math.random() * this.width,
      y: this.height * 0.16 + Math.random() * (this.height * 0.8),
      vx: (Math.random() - 0.5) * 18,
      vy: (Math.random() - 0.5) * 14,
      r: 1.8 + Math.random() * 2.2,
      pulsePhase: Math.random() * Math.PI * 2,
      pulseSpeed: 1.4 + Math.random() * 2.2,
      wanderSeed: Math.random() * 100,
      warmth: Math.random() > 0.35 ? "chartreuse" : "amber",
    }));

    // Nocturnal pale moths near moonlight
    this.moths = Array.from({ length: 4 }, () => ({
      x: this.width * (0.55 + Math.random() * 0.4),
      y: 80 + Math.random() * 260,
      angle: Math.random() * Math.PI * 2,
      orbitR: 35 + Math.random() * 75,
      cx: this.width * (0.62 + Math.random() * 0.28),
      cy: 110 + Math.random() * 220,
      wingPhase: Math.random() * Math.PI * 2,
      speed: 0.7 + Math.random() * 0.65,
    }));

    // Soft nocturnal valley mist bands
    this.mistBands = Array.from({ length: 4 }, (_, i) => ({
      x: (i / 4) * this.width,
      y: this.height * (0.58 + i * 0.11),
      w: 440 + Math.random() * 340,
      h: 90 + Math.random() * 65,
      vx: (i % 2 === 0 ? 1 : -1) * (5 + Math.random() * 6),
    }));
  }

  createAmbientLeaf(randomY = false) {
    const colors = ["#3B7E4B", "#5BA157", "#8AB85C", "#E4AE3C", "#C56338"];
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : -30,
      vx: 10 + Math.random() * 16,
      vy: 18 + Math.random() * 20,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 1.4,
      swayPhase: Math.random() * Math.PI * 2,
      size: 6 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 0.72,
      burst: false,
    };
  }

  /**
   * Release fluttering leaves when the owl lands on or kicks off from a branch
   */
  spawnLeafBurst(vx, vy, count = 6) {
    const colors = ["#2F7B4B", "#529D54", "#F2BE3E", "#3B8E56"];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 28 + Math.random() * 58;
      this.leaves.push({
        x: vx + (Math.random() - 0.5) * 44,
        y: vy + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed * 0.6 - 14,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 4.5,
        swayPhase: Math.random() * Math.PI * 2,
        size: 5 + Math.random() * 5.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 0.92,
        burst: true,
        life: 0,
        maxLife: 2.6 + Math.random() * 1.4,
      });
    }
  }

  /**
   * Release soft floating downy owl feathers during preening (理毛) or flight
   */
  spawnFeathers(vx, vy, count = 3) {
    for (let i = 0; i < count; i++) {
      this.feathers.push({
        x: vx + (Math.random() - 0.5) * 32,
        y: vy + (Math.random() - 0.5) * 24,
        vx: (Math.random() - 0.5) * 24,
        vy: 12 + Math.random() * 16,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 22 + Math.random() * 20,
        rot: (Math.random() - 0.5) * 0.7,
        size: 7 + Math.random() * 5,
        life: 0,
        maxLife: 4.2 + Math.random() * 2.2,
      });
    }
  }

  start() {
    if (this.rafId) return;
    this.lastTime = performance.now();
    const tick = (now) => {
      const dt = Math.min((now - this.lastTime) / 1000, 0.05);
      this.lastTime = now;
      this.update(dt, now);
      this.render(now);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  update(dt, now) {
    const targetMix = this.theme === "night" ? 1 : 0;
    this.nightMix += (targetMix - this.nightMix) * Math.min(1, dt * 2.4);

    // Day Pollen
    for (const p of this.pollen) {
      p.phase += dt * 1.6;
      p.x += (p.vx + Math.sin(p.phase) * 8) * dt;
      p.y += (p.vy + Math.cos(p.phase * 0.8) * 5) * dt;
      if (p.x > this.width + 20) p.x = -20;
      if (p.y < -20) p.y = this.height + 20;
    }

    // Butterflies
    for (const b of this.butterflies) {
      b.wingPhase += dt * b.wingSpeed;
      b.wanderPhase += dt * 1.4;
      b.x += b.vx * dt;
      b.y += Math.sin(b.wanderPhase) * 22 * dt;
      if (b.vx > 0 && b.x > this.width + 60) {
        b.x = -50;
        b.y = 100 + Math.random() * (this.height * 0.65);
      } else if (b.vx < 0 && b.x < -60) {
        b.x = this.width + 50;
        b.y = 100 + Math.random() * (this.height * 0.65);
      }
    }

    // Distant gliding birds
    for (const bird of this.birds) {
      bird.flapPhase += dt * 4.4;
      bird.x += bird.speed * bird.dir * dt;
      bird.y += Math.sin(bird.flapPhase * 0.4) * 5 * dt;
      if (bird.dir > 0 && bird.x > this.width + 120) {
        bird.x = -120 - Math.random() * 240;
        bird.y = 55 + Math.random() * 160;
      } else if (bird.dir < 0 && bird.x < -120) {
        bird.x = this.width + 120 + Math.random() * 240;
        bird.y = 55 + Math.random() * 160;
      }
    }

    // Leaves (ambient + branch bursts)
    for (let i = this.leaves.length - 1; i >= 0; i--) {
      const l = this.leaves[i];
      l.swayPhase += dt * 2.4;
      l.rot += l.vRot * dt;
      if (l.burst) {
        l.life += dt;
        l.vx *= 0.96;
        l.vy = Math.min(l.vy + 42 * dt, 44);
        l.x += (l.vx + Math.sin(l.swayPhase) * 18) * dt;
        l.y += l.vy * dt;
        l.alpha = Math.max(0, 0.9 * (1 - l.life / l.maxLife));
        if (l.life >= l.maxLife) this.leaves.splice(i, 1);
      } else {
        l.x += (l.vx + Math.sin(l.swayPhase) * 16) * dt;
        l.y += l.vy * dt;
        if (l.y > this.height + 30 || l.x > this.width + 40) {
          this.leaves[i] = this.createAmbientLeaf(false);
        }
      }
    }

    // Fireflies (Night)
    for (const f of this.fireflies) {
      f.pulsePhase += dt * f.pulseSpeed;
      f.wanderSeed += dt * 0.9;
      f.vx += Math.cos(f.wanderSeed) * 12 * dt;
      f.vy += Math.sin(f.wanderSeed * 1.3) * 10 * dt;
      f.vx = Math.max(-22, Math.min(22, f.vx));
      f.vy = Math.max(-18, Math.min(18, f.vy));
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.x < -20) f.x = this.width + 20;
      if (f.x > this.width + 20) f.x = -20;
      if (f.y < this.height * 0.12) f.y = this.height * 0.94;
      if (f.y > this.height + 20) f.y = this.height * 0.2;
    }

    // Nocturnal moths
    for (const m of this.moths) {
      m.angle += dt * m.speed;
      m.wingPhase += dt * 16;
      m.x = m.cx + Math.cos(m.angle) * m.orbitR;
      m.y = m.cy + Math.sin(m.angle * 1.4) * (m.orbitR * 0.55);
    }

    // Mist bands
    for (const mb of this.mistBands) {
      mb.x += mb.vx * dt;
      if (mb.vx > 0 && mb.x - mb.w > this.width) mb.x = -mb.w;
      if (mb.vx < 0 && mb.x + mb.w < 0) mb.x = this.width + mb.w;
    }

    // Rare Night Shooting Star
    if (this.nightMix > 0.65 && !this.shootingStar && now > this.nextShootingStarAt) {
      this.shootingStar = {
        x: this.width * (0.2 + Math.random() * 0.55),
        y: 35 + Math.random() * 140,
        vx: 380 + Math.random() * 160,
        vy: 145 + Math.random() * 80,
        life: 0,
        maxLife: 0.72,
      };
      this.nextShootingStarAt = now + 9000 + Math.random() * 11000;
    }
    if (this.shootingStar) {
      this.shootingStar.life += dt;
      this.shootingStar.x += this.shootingStar.vx * dt;
      this.shootingStar.y += this.shootingStar.vy * dt;
      if (this.shootingStar.life >= this.shootingStar.maxLife) {
        this.shootingStar = null;
      }
    }

    // Downy Owl Feathers
    for (let i = this.feathers.length - 1; i >= 0; i--) {
      const ft = this.feathers[i];
      ft.life += dt;
      ft.swayPhase += dt * 2.8;
      ft.vx *= 0.97;
      ft.x += (ft.vx + Math.sin(ft.swayPhase) * ft.swayAmp) * dt;
      ft.y += ft.vy * dt;
      ft.rot = Math.sin(ft.swayPhase) * 0.52;
      if (ft.life >= ft.maxLife) this.feathers.splice(i, 1);
    }
  }

  render(now) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    const dayAlpha = 1 - this.nightMix;
    const nightAlpha = this.nightMix;

    // 1. NIGHT SKY: Twinkling Stars + Shooting Star
    if (nightAlpha > 0.02) {
      ctx.save();
      for (const s of this.stars) {
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(now * 0.001 * s.speed + s.phase));
        ctx.fillStyle = `rgba(255, 250, 228, ${(twinkle * nightAlpha * 0.85).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (this.shootingStar) {
        const ss = this.shootingStar;
        const p = ss.life / ss.maxLife;
        const a = Math.sin(p * Math.PI) * nightAlpha;
        const grad = ctx.createLinearGradient(ss.x, ss.y, ss.x - ss.vx * 0.16, ss.y - ss.vy * 0.16);
        grad.addColorStop(0, `rgba(255, 252, 234, ${a.toFixed(3)})`);
        grad.addColorStop(1, "rgba(255, 252, 234, 0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ss.x, ss.y);
        ctx.lineTo(ss.x - ss.vx * 0.16, ss.y - ss.vy * 0.16);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. DAY SKY: Distant Birds, Sunlit Pollen, Butterflies
    if (dayAlpha > 0.02) {
      ctx.save();
      // Distant gliding birds
      ctx.strokeStyle = `rgba(38, 66, 52, ${(0.32 * dayAlpha).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      for (const bird of this.birds) {
        const wingY = Math.sin(bird.flapPhase) * 5 * bird.scale;
        ctx.beginPath();
        ctx.moveTo(bird.x - 10 * bird.scale, bird.y + wingY);
        ctx.quadraticCurveTo(bird.x - 4 * bird.scale, bird.y - 4 * bird.scale, bird.x, bird.y);
        ctx.quadraticCurveTo(bird.x + 4 * bird.scale, bird.y - 4 * bird.scale, bird.x + 10 * bird.scale, bird.y + wingY);
        ctx.stroke();
      }

      // Sunlit pollen dust motes
      for (const p of this.pollen) {
        const a = p.alpha * dayAlpha * (0.65 + 0.35 * Math.sin(p.phase));
        ctx.fillStyle = `rgba(255, 251, 218, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Forest Butterflies
      for (const b of this.butterflies) {
        const flap = 0.25 + 0.75 * Math.abs(Math.sin(b.wingPhase));
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.scale(b.vx >= 0 ? b.scale : -b.scale, b.scale);
        ctx.globalAlpha = 0.85 * dayAlpha;
        // Upper wing
        ctx.fillStyle = b.hue;
        ctx.beginPath();
        ctx.ellipse(-2, -4 * flap, 7.5, 5.2 * flap, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = b.accent;
        ctx.beginPath();
        ctx.ellipse(2, -3.5 * flap, 5.5, 4.2 * flap, 0.25, 0, Math.PI * 2);
        ctx.fill();
        // Body
        ctx.fillStyle = "#3E2618";
        ctx.beginPath();
        ctx.ellipse(0, 0, 4.5, 1.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // 3. SHARED: Gently Falling Leaves & Takeoff Bursts
    ctx.save();
    for (const l of this.leaves) {
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.rot);
      ctx.globalAlpha = l.alpha * (1 - nightAlpha * 0.45);
      ctx.fillStyle = l.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, l.size, l.size * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(-l.size * 0.8, 0);
      ctx.lineTo(l.size * 0.8, 0);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // 4. NIGHT FOREST: Valley Mist, Moths & Glowing Fireflies
    if (nightAlpha > 0.02) {
      ctx.save();
      // Drifting valley mist
      for (const mb of this.mistBands) {
        const grad = ctx.createRadialGradient(mb.x, mb.y, 10, mb.x, mb.y, mb.w * 0.55);
        grad.addColorStop(0, `rgba(166, 214, 210, ${(0.075 * nightAlpha).toFixed(3)})`);
        grad.addColorStop(1, "rgba(166, 214, 210, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(mb.x, mb.y, mb.w * 0.55, mb.h, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Nocturnal Moths
      for (const m of this.moths) {
        const flap = 0.3 + 0.7 * Math.abs(Math.sin(m.wingPhase));
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.globalAlpha = 0.52 * nightAlpha;
        ctx.fillStyle = "#EAE2C9";
        ctx.beginPath();
        ctx.ellipse(-4, 0, 5, 3.2 * flap, -0.25, 0, Math.PI * 2);
        ctx.ellipse(4, 0, 5, 3.2 * flap, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Glowing Fireflies
      for (const f of this.fireflies) {
        const pulse = Math.pow(0.5 + 0.5 * Math.sin(f.pulsePhase), 1.8);
        const alpha = (0.12 + 0.88 * pulse) * nightAlpha;
        const glowR = f.r * (4.5 + pulse * 4);
        const grad = ctx.createRadialGradient(f.x, f.y, 0.5, f.x, f.y, glowR);
        if (f.warmth === "chartreuse") {
          grad.addColorStop(0, `rgba(240, 255, 168, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.35, `rgba(186, 232, 86, ${(alpha * 0.45).toFixed(3)})`);
          grad.addColorStop(1, "rgba(186, 232, 86, 0)");
        } else {
          grad.addColorStop(0, `rgba(255, 232, 150, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.35, `rgba(244, 184, 72, ${(alpha * 0.45).toFixed(3)})`);
          grad.addColorStop(1, "rgba(244, 184, 72, 0)");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(255, 255, 235, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 5. SHARED EVENT: Downy Owl Feathers (drifting during Preening)
    if (this.feathers.length > 0) {
      ctx.save();
      for (const ft of this.feathers) {
        const fade = ft.life < 0.4 ? ft.life / 0.4 : Math.max(0, 1 - (ft.life - 0.4) / (ft.maxLife - 0.4));
        ctx.save();
        ctx.translate(ft.x, ft.y);
        ctx.rotate(ft.rot);
        ctx.globalAlpha = fade * 0.9;
        // Cream feather vane
        ctx.fillStyle = "#F6EFE2";
        ctx.beginPath();
        ctx.ellipse(0, 0, ft.size, ft.size * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        // Signature dark teardrop tip (Reference 1)
        ctx.fillStyle = "#4A2A17";
        ctx.beginPath();
        ctx.arc(ft.size * 0.55, 0, ft.size * 0.22, 0, Math.PI * 2);
        ctx.fill();
        // Central quill line
        ctx.strokeStyle = "#CBBAA1";
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(-ft.size * 1.15, 0);
        ctx.lineTo(ft.size * 0.7, 0);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
  }
}
