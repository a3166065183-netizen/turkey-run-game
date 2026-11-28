export function clearEffects(state) {
  state.particles.length = 0;
  state.floaters.length = 0;
}

export function addFloater(state, text, x, y, color = '#fff2cf', size = 26) {
  state.floaters.push({ text, x, y, color, size, life: 1, maximumLife: 1 });
}

function addParticle(state, particle) {
  if (state.particles.length < 240) state.particles.push(particle);
}

export function featherBurst(state, random, x, y, count = 12, gold = false) {
  const colors = gold ? ['#ffd55c', '#fff0a5', '#ee9138'] : ['#a85132', '#e6923d', '#f5c354', '#6e382d'];
  for (let index = 0; index < count; index += 1) {
    const angle = random() * Math.PI * 2;
    const speed = 80 + random() * 290;
    addParticle(state, {
      kind: 'feather', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 100,
      life: 0.7 + random() * 0.65, maximumLife: 1.35, rotation: random() * 6.28,
      spin: (random() - 0.5) * 9, color: colors[index % colors.length], size: 7 + random() * 8,
    });
  }
}

export function dustBurst(state, random, x, y, count = 8) {
  for (let index = 0; index < count; index += 1) {
    addParticle(state, {
      kind: 'dust', x: x + (random() - 0.5) * 50, y: y - random() * 10,
      vx: -40 - random() * 160, vy: -30 - random() * 90,
      life: 0.35 + random() * 0.3, maximumLife: 0.65,
      color: '#e9bb75', size: 5 + random() * 12, rotation: 0, spin: 0,
    });
  }
}

export function woodBurst(state, random, x, y) {
  for (let index = 0; index < 18; index += 1) {
    addParticle(state, {
      kind: index % 3 === 0 ? 'star' : 'chip', x, y: y - 30,
      vx: (random() - 0.5) * 480, vy: -100 - random() * 350,
      life: 0.55 + random() * 0.45, maximumLife: 1,
      color: index % 3 === 0 ? '#ffe285' : '#a96535', size: 5 + random() * 9,
      rotation: random() * 6.28, spin: (random() - 0.5) * 12,
    });
  }
}

export function pieBurst(state, random, x, y) {
  for (let index = 0; index < 16; index += 1) {
    addParticle(state, {
      kind: 'crumb', x, y, vx: (random() - 0.5) * 330, vy: -80 - random() * 260,
      life: 0.7 + random() * 0.5, maximumLife: 1.2,
      color: index % 2 ? '#f3ae4b' : '#fff0b0', size: 4 + random() * 7,
      rotation: 0, spin: 0,
    });
  }
}

export function updateEffects(state, dt, worldSpeed) {
  for (const particle of state.particles) {
    particle.life -= dt;
    particle.x += (particle.vx - worldSpeed * 0.15) * dt;
    particle.y += particle.vy * dt;
    particle.vy += (particle.kind === 'feather' ? 320 : 720) * dt;
    particle.vx *= 1 - dt * 1.8;
    particle.rotation += particle.spin * dt;
  }
  state.particles = state.particles.filter((particle) => particle.life > 0);
  for (const floater of state.floaters) {
    floater.life -= dt;
    floater.y -= 42 * dt;
  }
  state.floaters = state.floaters.filter((floater) => floater.life > 0);
}
