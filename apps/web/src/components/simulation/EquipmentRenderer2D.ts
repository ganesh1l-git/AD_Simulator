/**
 * EquipmentRenderer2D.ts
 * Apple Pro Aerospace 2D Vector Rendering Engine for IADES.
 * Replaces rudimentary dots with high-craft vector silhouettes,
 * directional flight headings, afterburner gradients, armored TEL launchers,
 * rotating AESA phased arrays, and kinetic intercept explosions.
 */

// Country Flag Emoji lookup
export const COUNTRY_FLAGS: Record<string, string> = {
  india: '🇮🇳',
  pakistan: '🇵🇰',
  china: '🇨🇳',
  usa: '🇺🇸',
  russia: '🇷🇺',
  israel: '🇮🇱',
  france: '🇫🇷',
  germany: '🇩🇪',
  uk: '🇬🇧',
  generic: '🌐',
};

/**
 * Draw a high-performance directional Fighter Jet silhouette
 * Oriented along its travel vector (headingAngle in radians)
 */
export function drawFighterJet(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  headingAngle: number,
  scale: number = 1,
  color: string = '#f59e0b',
  isA2A: boolean = false,
  isReturning: boolean = false
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(headingAngle + Math.PI / 2); // Rotate to heading (0 rad = up)

  const s = scale * 1.15;

  // Supersonic Wingtip Contrails (Delicate aerospace trails)
  if (!isReturning) {
    ctx.strokeStyle = `${color}25`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(14 * s, 6 * s);
    ctx.lineTo(14 * s, 26 * s);
    ctx.moveTo(-14 * s, 6 * s);
    ctx.lineTo(-14 * s, 26 * s);
    ctx.stroke();

    // Twin Afterburner Plumes (Soft supersonic shock trail)
    const plumeLen = (12 + Math.random() * 4) * s;
    const plumeGrad = ctx.createLinearGradient(0, 8 * s, 0, (8 + plumeLen) * s);
    plumeGrad.addColorStop(0, '#ffffff');
    plumeGrad.addColorStop(0.2, '#f59e0b');
    plumeGrad.addColorStop(0.6, `${color}90`);
    plumeGrad.addColorStop(1, 'transparent');

    ctx.fillStyle = plumeGrad;
    // Right nozzle plume
    ctx.beginPath();
    ctx.moveTo(1.2 * s, 8.5 * s);
    ctx.lineTo(3.2 * s, 8.5 * s);
    ctx.lineTo(2.2 * s, (8.5 + plumeLen) * s);
    ctx.closePath();
    ctx.fill();

    // Left nozzle plume
    ctx.beginPath();
    ctx.moveTo(-1.2 * s, 8.5 * s);
    ctx.lineTo(-3.2 * s, 8.5 * s);
    ctx.lineTo(-2.2 * s, (8.5 + plumeLen) * s);
    ctx.closePath();
    ctx.fill();
  }

  // Airframe Fuselage (Stealth Matte Graphite Body with Luminous Edge)
  ctx.fillStyle = isReturning ? '#1e293b' : '#0c1322';
  ctx.strokeStyle = isReturning ? 'rgba(100, 116, 139, 0.4)' : color;
  ctx.lineWidth = 1.2;

  ctx.beginPath();
  // Nose radome
  ctx.moveTo(0, -18 * s);
  // Forward chined fuselage
  ctx.lineTo(2.4 * s, -10 * s);
  // Right canard strake
  ctx.lineTo(6 * s, -6.5 * s);
  ctx.lineTo(3.2 * s, -3.5 * s);
  // Right swept delta wing
  ctx.lineTo(14 * s, 4.5 * s);
  ctx.lineTo(13 * s, 7 * s);
  ctx.lineTo(4 * s, 5 * s);
  // Right canted twin stabilizer
  ctx.lineTo(5.2 * s, 10.5 * s);
  ctx.lineTo(2.2 * s, 9 * s);
  // Center exhaust deck
  ctx.lineTo(0, 8 * s);
  // Left canted twin stabilizer
  ctx.lineTo(-2.2 * s, 9 * s);
  ctx.lineTo(-5.2 * s, 10.5 * s);
  // Left delta wing
  ctx.lineTo(-4 * s, 5 * s);
  ctx.lineTo(-13 * s, 7 * s);
  ctx.lineTo(-14 * s, 4.5 * s);
  // Left canard
  ctx.lineTo(-3.2 * s, -3.5 * s);
  ctx.lineTo(-6 * s, -6.5 * s);
  ctx.lineTo(-2.4 * s, -10 * s);
  ctx.closePath();

  ctx.fill();
  ctx.stroke();

  // Internal Stealth Facet Lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.moveTo(0, -18 * s);
  ctx.lineTo(0, 7 * s);
  ctx.moveTo(2.4 * s, -10 * s);
  ctx.lineTo(4 * s, 5 * s);
  ctx.moveTo(-2.4 * s, -10 * s);
  ctx.lineTo(-4 * s, 5 * s);
  ctx.stroke();

  // Glass Cockpit Canopy
  const canopyGrad = ctx.createLinearGradient(0, -11 * s, 0, -3 * s);
  canopyGrad.addColorStop(0, '#fde68a');
  canopyGrad.addColorStop(0.5, '#b45309');
  canopyGrad.addColorStop(1, '#451a03');

  ctx.fillStyle = isReturning ? '#334155' : canopyGrad;
  ctx.beginPath();
  ctx.ellipse(0, -7 * s, 1.5 * s, 4 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 0.75;
  ctx.stroke();

  ctx.restore();
}

/**
 * Draw a Cruise / Hypersonic Missile silhouette
 */
export function drawCruiseMissile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  headingAngle: number,
  scale: number = 1,
  color: string = '#ff453a'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(headingAngle + Math.PI / 2);

  const s = scale * 1.05;

  // Ionized Shock Mach Wake (Delicate expanding cone)
  ctx.strokeStyle = `${color}30`;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(0, -16 * s);
  ctx.lineTo(10 * s, 16 * s);
  ctx.moveTo(0, -16 * s);
  ctx.lineTo(-10 * s, 16 * s);
  ctx.stroke();

  // Exhaust ion trail
  const flameLen = (12 + Math.random() * 5) * s;
  const flameGrad = ctx.createLinearGradient(0, 9 * s, 0, (9 + flameLen) * s);
  flameGrad.addColorStop(0, '#ffffff');
  flameGrad.addColorStop(0.3, color);
  flameGrad.addColorStop(1, 'transparent');

  ctx.fillStyle = flameGrad;
  ctx.beginPath();
  ctx.moveTo(-1.6 * s, 9 * s);
  ctx.lineTo(0, (9 + flameLen) * s);
  ctx.lineTo(1.6 * s, 9 * s);
  ctx.closePath();
  ctx.fill();

  // Aerodynamic Missile Fuselage
  ctx.fillStyle = '#0c1322';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.1;

  ctx.beginPath();
  // Pointed radome nose
  ctx.moveTo(0, -16 * s);
  ctx.lineTo(1.8 * s, -10 * s);
  // Cylindrical body
  ctx.lineTo(1.8 * s, -2 * s);
  // Right mid-wing
  ctx.lineTo(8 * s, 1.5 * s);
  ctx.lineTo(8 * s, 3.5 * s);
  ctx.lineTo(1.8 * s, 2 * s);
  // Rear body
  ctx.lineTo(1.8 * s, 7.5 * s);
  // Right tail fin
  ctx.lineTo(5.5 * s, 9.5 * s);
  ctx.lineTo(4.5 * s, 10.5 * s);
  ctx.lineTo(1.4 * s, 9 * s);
  // Nozzle
  ctx.lineTo(-1.4 * s, 9 * s);
  // Left tail fin
  ctx.lineTo(-4.5 * s, 10.5 * s);
  ctx.lineTo(-5.5 * s, 9.5 * s);
  ctx.lineTo(-1.8 * s, 7.5 * s);
  // Left mid-wing
  ctx.lineTo(-1.8 * s, 2 * s);
  ctx.lineTo(-8 * s, 3.5 * s);
  ctx.lineTo(-8 * s, 1.5 * s);
  ctx.lineTo(-1.8 * s, -2 * s);
  ctx.lineTo(-1.8 * s, -10 * s);
  ctx.closePath();

  ctx.fill();
  ctx.stroke();

  // Dorsal centerline
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(0, -15 * s);
  ctx.lineTo(0, 8 * s);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draw a Ballistic Missile / Re-entry Vehicle silhouette
 */
export function drawBallisticMissile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  headingAngle: number,
  scale: number = 1,
  color: string = '#dc2626'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(headingAngle + Math.PI / 2);

  const s = scale * 1.1;

  // Ionized plasma re-entry aura (Subtle Mach shockwave)
  ctx.fillStyle = `${color}15`;
  ctx.beginPath();
  ctx.arc(0, 0, 16 * s, 0, Math.PI * 2);
  ctx.fill();

  // Hypersonic propulsion wake plume
  const flameLen = (16 + Math.random() * 6) * s;
  const flameGrad = ctx.createLinearGradient(0, 10 * s, 0, (10 + flameLen) * s);
  flameGrad.addColorStop(0, '#ffffff');
  flameGrad.addColorStop(0.2, '#fde047');
  flameGrad.addColorStop(0.5, color);
  flameGrad.addColorStop(1, 'transparent');

  ctx.fillStyle = flameGrad;
  ctx.beginPath();
  ctx.moveTo(-2.5 * s, 10 * s);
  ctx.lineTo(0, (10 + flameLen) * s);
  ctx.lineTo(2.5 * s, 10 * s);
  ctx.closePath();
  ctx.fill();

  // Ballistic RV Conical Body (Stealth Graphite with Luminous Edge)
  ctx.fillStyle = '#0c1322';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.2;

  ctx.beginPath();
  ctx.moveTo(0, -18 * s); // Needle sharp nose
  ctx.lineTo(2.8 * s, -9 * s);
  ctx.lineTo(3.2 * s, 7 * s);
  // Right grid fin
  ctx.lineTo(6.5 * s, 9.5 * s);
  ctx.lineTo(5.5 * s, 11 * s);
  ctx.lineTo(2.8 * s, 10 * s);
  ctx.lineTo(-2.8 * s, 10 * s);
  // Left grid fin
  ctx.lineTo(-5.5 * s, 11 * s);
  ctx.lineTo(-6.5 * s, 9.5 * s);
  ctx.lineTo(-3.2 * s, 7 * s);
  ctx.lineTo(-2.8 * s, -9 * s);
  ctx.closePath();

  ctx.fill();
  ctx.stroke();

  // Re-entry heat shield nose cap
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -18 * s);
  ctx.lineTo(1.8 * s, -12 * s);
  ctx.lineTo(-1.8 * s, -12 * s);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Draw a Drone / UAV / Loitering Munition silhouette (Delta wing / Pusher prop)
 */
export function drawDroneUAV(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  headingAngle: number,
  scale: number = 1,
  color: string = '#f59e0b'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(headingAngle + Math.PI / 2);

  const s = scale * 1.05;

  // Delta flying-wing (Shahed/Harop style with Stealth Graphite Body)
  ctx.fillStyle = '#0c1322';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.1;

  ctx.beginPath();
  ctx.moveTo(0, -12 * s); // Nose
  ctx.lineTo(13 * s, 7.5 * s); // Right wingtip
  ctx.lineTo(11 * s, 9.5 * s);
  ctx.lineTo(2.8 * s, 6.5 * s);
  ctx.lineTo(0, 8.5 * s); // Rear engine hub
  ctx.lineTo(-2.8 * s, 6.5 * s);
  ctx.lineTo(-11 * s, 9.5 * s);
  ctx.lineTo(-13 * s, 7.5 * s); // Left wingtip
  ctx.closePath();

  ctx.fill();
  ctx.stroke();

  // Internal wing facet lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(0, -12 * s);
  ctx.lineTo(2.8 * s, 6.5 * s);
  ctx.moveTo(0, -12 * s);
  ctx.lineTo(-2.8 * s, 6.5 * s);
  ctx.stroke();

  // Spinning Pusher Propeller Arc
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.arc(0, 9.5 * s, 3.5 * s, 0, Math.PI * 2);
  ctx.stroke();

  // Optical sensor gimbal turret
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(0, -5.5 * s, 1.8 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draw a SAM Missile Battery (Tactical 8x8 Transporter Erector Launcher - TEL vehicle)
 */
export function drawSAMBattery(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number = 1,
  color: string = '#30d158',
  isDestroyed: boolean = false,
  ammoLeft: number = 4
) {
  ctx.save();
  ctx.translate(x, y);

  const s = scale * 1.15;

  if (isDestroyed) {
    // Battle-damaged wreckage
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(-15 * s, -8 * s, 30 * s, 16 * s, 3 * s);
    ctx.fill();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Red KIA Cross
    ctx.beginPath();
    ctx.moveTo(-11 * s, -7 * s);
    ctx.lineTo(11 * s, 7 * s);
    ctx.moveTo(11 * s, -7 * s);
    ctx.lineTo(-11 * s, 7 * s);
    ctx.stroke();

    ctx.restore();
    return;
  }

  // Active defensive pulsing aura
  ctx.strokeStyle = `${color}35`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 18 * s, 0, Math.PI * 2);
  ctx.stroke();

  // 8x8 Armored TEL Chassis
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-16 * s, -7.5 * s, 32 * s, 15 * s, 3.5 * s);
  ctx.fill();
  ctx.stroke();

  // 8 Wheels
  ctx.fillStyle = '#1e293b';
  for (let i = -12; i <= 12; i += 8) {
    ctx.fillRect(i * s - 2 * s, -9.5 * s, 4.5 * s, 2 * s);
    ctx.fillRect(i * s - 2 * s, 7.5 * s, 4.5 * s, 2 * s);
  }

  // Driver Armored Cab (Left)
  ctx.fillStyle = `${color}35`;
  ctx.fillRect(-15 * s, -5.5 * s, 6.5 * s, 11 * s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.strokeRect(-15 * s, -5.5 * s, 6.5 * s, 11 * s);

  // Elevated Missile Launch Canister Tubes (Right)
  const tubeColors = ammoLeft > 0 ? color : '#64748b';
  ctx.fillStyle = tubeColors;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 0.75;

  const canisterWidth = 15 * s;
  const canisterHeight = 2.4 * s;

  ctx.fillRect(-4 * s, -5.5 * s, canisterWidth, canisterHeight);
  ctx.strokeRect(-4 * s, -5.5 * s, canisterWidth, canisterHeight);

  ctx.fillRect(-4 * s, -2.2 * s, canisterWidth, canisterHeight);
  ctx.strokeRect(-4 * s, -2.2 * s, canisterWidth, canisterHeight);

  ctx.fillRect(-4 * s, 1.1 * s, canisterWidth, canisterHeight);
  ctx.strokeRect(-4 * s, 1.1 * s, canisterWidth, canisterHeight);

  ctx.fillRect(-4 * s, 4.4 * s, canisterWidth, canisterHeight);
  ctx.strokeRect(-4 * s, 4.4 * s, canisterWidth, canisterHeight);

  // Missile tip nose caps
  ctx.fillStyle = ammoLeft > 0 ? '#ef4444' : '#475569';
  ctx.fillRect(11 * s, -5.5 * s, 2 * s, canisterHeight);
  ctx.fillRect(11 * s, -2.2 * s, 2 * s, canisterHeight);
  ctx.fillRect(11 * s, 1.1 * s, 2 * s, canisterHeight);
  ctx.fillRect(11 * s, 4.4 * s, 2 * s, canisterHeight);

  // Ready Status LED
  ctx.fillStyle = ammoLeft > 0 ? '#30d158' : '#f59e0b';
  ctx.beginPath();
  ctx.arc(-11.5 * s, 0, 2.2 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draw a Phased Array Radar Station (e.g. Green Pine / Swordfish / AN/TPY-2)
 */
export function drawRadarStation(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number = 1,
  color: string = '#f59e0b',
  sweepAngle: number = 0,
  isDestroyed: boolean = false
) {
  ctx.save();
  ctx.translate(x, y);

  const s = scale * 1.15;

  if (isDestroyed) {
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(0, 0, 13 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-9 * s, -9 * s);
    ctx.lineTo(9 * s, 9 * s);
    ctx.moveTo(9 * s, -9 * s);
    ctx.lineTo(-9 * s, 9 * s);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Active Sweeping Conical Radar Wave
  const sweepLen = 48 * s;
  const sweepGrad = ctx.createRadialGradient(0, 0, 2 * s, 0, 0, sweepLen);
  sweepGrad.addColorStop(0, 'rgba(245, 158, 11, 0.45)');
  sweepGrad.addColorStop(0.7, 'rgba(245, 158, 11, 0.08)');
  sweepGrad.addColorStop(1, 'transparent');

  ctx.fillStyle = sweepGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, sweepLen, sweepAngle - 0.38, sweepAngle + 0.38);
  ctx.closePath();
  ctx.fill();

  // Radar Trailer / Platform Foundation
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-13 * s, -13 * s, 26 * s, 26 * s, 4 * s);
  ctx.fill();
  ctx.stroke();

  // Rotating Phased Array Planar Antenna
  ctx.save();
  ctx.rotate(sweepAngle);

  // Rectangular Phased Array Panel
  ctx.fillStyle = `${color}40`;
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 1.5;
  ctx.fillRect(-2.5 * s, -11 * s, 5 * s, 22 * s);
  ctx.strokeRect(-2.5 * s, -11 * s, 5 * s, 22 * s);

  // Antenna feed horn / transmitter dot
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(3.5 * s, 0, 2.2 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Center Pivot Hub
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(0, 0, 4 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draw an Interceptor Missile in Flight
 */
export function drawInterceptorMissile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  headingAngle: number,
  startX: number,
  startY: number,
  scale: number = 1,
  color: string = '#22c55e',
  isA2A: boolean = false
) {
  // Rocket Contrail Smoke Line
  ctx.strokeStyle = `${color}55`;
  ctx.lineWidth = isA2A ? 1.5 : 2.2;
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.lineTo(x, y);
  ctx.stroke();

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(headingAngle + Math.PI / 2);

  const s = scale * 0.95;

  // Exhaust flame
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(-1.5 * s, 7 * s);
  ctx.lineTo(0, (7 + 10 * Math.random()) * s);
  ctx.lineTo(1.5 * s, 7 * s);
  ctx.closePath();
  ctx.fill();

  // Interceptor Dart Body
  ctx.fillStyle = color;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 0.85;

  ctx.beginPath();
  ctx.moveTo(0, -12 * s); // Pointed nose
  ctx.lineTo(2 * s, -6 * s);
  ctx.lineTo(2 * s, 5.5 * s);
  // Tail fins
  ctx.lineTo(5 * s, 8.5 * s);
  ctx.lineTo(-5 * s, 8.5 * s);
  ctx.lineTo(-2 * s, 5.5 * s);
  ctx.lineTo(-2 * s, -6 * s);
  ctx.closePath();

  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Draw an Animated Kinetic Intercept Explosion
 * High-altitude kinetic kill vehicle (KKV) shockwave & particle dispersal
 */
export function drawExplosion(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  progress: number, // 0 to 1
  kind: 'kinetic' | 'self_destruct' = 'kinetic'
) {
  ctx.save();
  ctx.translate(x, y);

  const isSD = kind === 'self_destruct';
  const easeOut = 1 - Math.pow(1 - progress, 3); // Apple cubic spring ease-out
  const maxRadius = isSD ? 22 : 32;
  const currentRadius = maxRadius * easeOut;
  const alpha = Math.max(0, 1 - progress);

  // High-Mach Detonation Flash (First 25% of progress)
  if (progress < 0.25) {
    const flashAlpha = (1 - progress / 0.25) * 0.9;
    ctx.fillStyle = isSD ? `rgba(226, 232, 240, ${flashAlpha})` : `rgba(255, 255, 255, ${flashAlpha})`;
    ctx.beginPath();
    ctx.arc(0, 0, (isSD ? 10 : 14) * (1 - progress), 0, Math.PI * 2);
    ctx.fill();
  }

  // Primary Kinetic Shockwave Ring
  ctx.strokeStyle = isSD ? `rgba(226, 232, 240, ${alpha * 0.78})` : `rgba(255, 255, 255, ${alpha * 0.85})`;
  if (isSD) ctx.setLineDash([3, 3]);
  ctx.lineWidth = 1.5 * (1 - progress);
  ctx.beginPath();
  ctx.arc(0, 0, currentRadius * 1.3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Secondary Ring
  ctx.strokeStyle = isSD ? `rgba(148, 163, 184, ${alpha * 0.55})` : `rgba(56, 189, 248, ${alpha * 0.6})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, currentRadius * 0.9, 0, Math.PI * 2);
  ctx.stroke();

  // Core Plasma / Flak Glow
  const fireGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, currentRadius);
  fireGrad.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.95})`);
  fireGrad.addColorStop(0.25, isSD ? `rgba(203, 213, 225, ${alpha * 0.75})` : `rgba(254, 240, 138, ${alpha * 0.8})`);
  fireGrad.addColorStop(0.6, isSD ? `rgba(100, 116, 139, ${alpha * 0.35})` : `rgba(244, 63, 94, ${alpha * 0.4})`);
  fireGrad.addColorStop(1, 'transparent');

  ctx.fillStyle = fireGrad;
  ctx.beginPath();
  ctx.arc(0, 0, currentRadius, 0, Math.PI * 2);
  ctx.fill();

  // Dispersing Kinetic Shrapnel / Spark Particles
  const numSparks = 10;
  for (let i = 0; i < numSparks; i++) {
    const angle = (i * Math.PI * 2) / numSparks + (i % 2 === 0 ? 0.2 : -0.15);
    const sparkDist = (currentRadius * 1.35 + (i % 3) * 6) * easeOut;
    const sx = Math.cos(angle) * sparkDist;
    const sy = Math.sin(angle) * sparkDist;
    const sparkSize = Math.max(0.5, 1.4 * (1 - progress));

    ctx.fillStyle = i % 2 === 0 ? `rgba(254, 240, 138, ${alpha})` : `rgba(56, 189, 248, ${alpha})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sparkSize, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draw the Central Command HQ Center
 * Geodesic defense dome, glowing perimeter, and active status beacon
 */
export function drawCommandHQ2D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  pulseTime: number = 0,
  isSelected: boolean = false
) {
  ctx.save();
  ctx.translate(x, y);

  // Concentric animated defense forcefield waves
  const waveRadius = 22 + (Math.sin(pulseTime * 2.5) + 1) * 6;
  const waveAlpha = 0.15 * (1 - (waveRadius - 22) / 12);
  ctx.strokeStyle = `rgba(56, 189, 248, ${Math.max(0, waveAlpha)})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, waveRadius, 0, Math.PI * 2);
  ctx.stroke();

  // Outer protective perimeter ring
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.stroke();

  // Translucent protective dome base
  const domeGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 16);
  domeGrad.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
  domeGrad.addColorStop(0.7, 'rgba(14, 165, 233, 0.2)');
  domeGrad.addColorStop(1, 'rgba(2, 132, 199, 0.05)');
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fill();

  // Geodesic command bunker dome
  ctx.fillStyle = '#09090b';
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Central pulsating command core
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Tactical Title Capsule below bunker
  const labelText = 'Command HQ';
  ctx.font = '600 10px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif';
  const textW = ctx.measureText(labelText).width;
  const badgeW = textW + 18;
  const badgeH = 18;
  const badgeY = 22;

  ctx.fillStyle = 'rgba(9, 9, 11, 0.9)';
  ctx.strokeStyle = isSelected ? '#f59e0b' : 'rgba(245, 158, 11, 0.35)';
  ctx.lineWidth = isSelected ? 1.5 : 1;
  ctx.beginPath();
  ctx.roundRect(-badgeW / 2, badgeY, badgeW, badgeH, 9);
  ctx.fill();
  ctx.stroke();

  // Active status dot
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(-badgeW / 2 + 7, badgeY + badgeH / 2, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Text
  ctx.fillStyle = '#fafafa';
  ctx.textBaseline = 'middle';
  ctx.fillText(labelText, -badgeW / 2 + 13, badgeY + badgeH / 2);

  ctx.restore();
}

/**
 * Draw a Tactical Target Reticle
 */
export function drawTargetReticle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number = 22,
  color: string = '#f59e0b',
  pulseTime: number = 0
) {
  ctx.save();
  ctx.translate(x, y);

  const rot = pulseTime * 0.8;
  ctx.rotate(rot);

  const r = radius + Math.sin(pulseTime * 4) * 2;
  const len = 7;

  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;

  // 4 Corner brackets
  const angles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
  angles.forEach(a => {
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(r - len, -r);
    ctx.lineTo(r, -r);
    ctx.lineTo(r, -r + len);
    ctx.stroke();
    ctx.restore();
  });

  // Soft glowing center ring
  ctx.strokeStyle = `${color}40`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.75, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draw an unobtrusive Apple micro-telemetry tag
 * Shown beside units without occluding the airframe
 */
export function drawMicroTag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  isThreat: boolean = false,
  isSelected: boolean = false
) {
  if (!label) return;

  ctx.save();
  ctx.font = '500 9px -apple-system, BlinkMacSystemFont, "SF Mono", "SF Pro Text", monospace';
  const textW = ctx.measureText(label).width;
  const padX = 5;
  const tagW = textW + padX * 2;
  const tagH = 14;

  const tagX = x + 12;
  const tagY = y - 7;

  // Glass capsule
  ctx.fillStyle = isSelected
    ? (isThreat ? 'rgba(239, 68, 68, 0.9)' : 'rgba(2, 132, 199, 0.9)')
    : (isThreat ? 'rgba(69, 10, 10, 0.75)' : 'rgba(15, 23, 42, 0.75)');

  ctx.strokeStyle = isSelected
    ? '#ffffff'
    : (isThreat ? 'rgba(248, 113, 113, 0.35)' : 'rgba(148, 163, 184, 0.25)');
  ctx.lineWidth = isSelected ? 1.2 : 0.8;

  ctx.beginPath();
  ctx.roundRect(tagX, tagY, tagW, tagH, 4);
  ctx.fill();
  ctx.stroke();

  // Text
  ctx.fillStyle = isSelected ? '#ffffff' : (isThreat ? '#fca5a5' : '#cbd5e1');
  ctx.textBaseline = 'middle';
  ctx.fillText(label, tagX + padX, tagY + tagH / 2);

  ctx.restore();
}

/**
 * Backward compatibility: Draw a clean Apple-style Military Callout Badge
 * (Used only when explicitly inspected or selected)
 */
export function drawEquipmentBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  title: string,
  specs: string,
  country?: string,
  isThreat: boolean = false
) {
  drawMicroTag(ctx, x, y, specs, isThreat, true);
}
