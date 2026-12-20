import crestSheet from "./art/season/crests.png";
import skyblade from "./art/steeds/sword.png";
import kirin from "./art/steeds/kirin.png";
import { shades } from "./variants.ts";
import { motes, refreshMs } from "./quality.ts";
import { field, colors as zoneColors, forecast } from "./battlefield.ts";
import { membersOnField } from "./formation.ts";
import { gates } from "./beyond.ts";
import { clash } from "./frontier.ts";
import { mantle } from "./allyRobes.ts";
import { drawGear } from "./gearArt.ts";
import { paintReaction, auraName } from "./infusion.ts";
import { paintSky, weather } from "./climate.ts";
import { paintDepth } from "./depth.ts";
import { spiritIndex, gateName } from "./spire.ts";
import { impact, knockout } from "./impact.ts";
import { dropStyle, illuminate } from "./dropArt.ts";
import { bossAura, shatter } from "./bossArt.ts";
import { actionPose, signatureArt } from "./allyArt.ts";
import { strikeArt, weaponStep } from "./weaponArt.ts";
import { frameAt, poseTime, stride } from "./motion.ts";
import { drawBlade } from "./blades.ts";
import { defenseArt } from "./defenseArt.ts";
import guardians from "./art/atlas/guardians.png";
import { lords, localAttack } from "./landlords.ts";
import scenery from "./art/atlas/scenery.png";
import { route } from "./atlas.ts";
import { robe, ascendArt } from "./ascensionArt.ts";
import { spiritArt } from "./domain.ts";
import { stageTrial } from "./ordealArt.ts";
import { drawTechnique } from "./skillArt.ts";
import { drawArray } from "./arrays.ts";
import { drawDuet, joint } from "./comboArt.ts";
import { twinLimit } from "./twins.ts";
import { sortie, knockback } from "./motion.ts";
import { marked } from "./commands.ts";
import { elite, raid } from "./rivals.ts";
import { drawBeast } from "./beastArt.ts";
import { floatTreasures } from "./treasureArt.ts";
import { alive, health, allyStats } from "./followers.ts";
import { position } from "./formation.ts";
import allies0 from "./art/allies0.webp";
import allies1 from "./art/allies1.webp";
import cast0 from "./art/cast0.webp";
import cast1 from "./art/cast1.webp";
import { look } from "./journey.ts";
import { drawPath } from "./pathArt.ts";
import Phaser from "phaser";
import idle from "../A02竹隐散修/待机对比/pixel-sprite-frames/spritesheet.png";
import actor from "../A02竹隐散修/方案C动作/A02.png";
import config from "../A02竹隐散修/方案C动作/A02.json";
import sky from "./art/lands.webp";
import strike from "./art/cast2.webp";
import enemies from "./art/enemies.webp";
import {
  boss,
  incomingTarget,
  stages,
  guardHP,
  volley,
  rearLimit,
  danger,
  foes,
  monster,
  stats,
  zone,
  type Event,
  type State,
} from "./world.ts";

const timings = config.attack.durationMs;
const ground = 267;
const heroX = 365;
const heights = [110, 132, 99, 192, 132, 129, 124, 201];
const distances = [134, 144, 170, 188, 148, 152, 166, 196];

export class Battle extends Phaser.Scene {
  state!: State;
  allies: Phaser.GameObjects.Sprite[] = [];
  spiritView!: ReturnType<typeof spiritArt>;
  adventureView!: ReturnType<typeof defenseArt>;
  trialView!: ReturnType<typeof stageTrial>;
  weaponArt!: Phaser.GameObjects.Graphics;
  ornaments!: Phaser.GameObjects.Graphics;
  bladeArt!: Phaser.GameObjects.Graphics;
  crest!: Phaser.GameObjects.Image;
  skyblade!: Phaser.GameObjects.Image;
  pursuit!: Phaser.GameObjects.Image;
  steed!: Phaser.GameObjects.Sprite;
  regalia!: Phaser.GameObjects.Graphics;
  hero!: Phaser.GameObjects.Sprite;
  guards: Phaser.GameObjects.Sprite[] = [];
  twin!: Phaser.GameObjects.Sprite;
  twinLabel!: Phaser.GameObjects.Text;
  rear!: Phaser.GameObjects.Sprite;
  scroll = 0;
  struck = { tick: -10, id: -1 };
  recoil(id: number) {
    return this.reducedSky || this.struck.id !== id
      ? 0
      : knockback(this.state.elapsedTicks - this.struck.tick);
  }
  aimX() {
    const s = this.state,
      i = marked(s);
    return i >= 0
      ? this.guards[i].x
      : s.twin && (s.focusTwin || !s.enemy)
        ? 806
        : this.mob.x;
  }
  mob!: Phaser.GameObjects.Sprite;
  mist!: Phaser.GameObjects.Graphics;
  near!: Phaser.GameObjects.Graphics;
  aura!: Phaser.GameObjects.Graphics;
  living = [false, false];
  bars!: Phaser.GameObjects.Graphics;
  label!: Phaser.GameObjects.Text;
  back!: Phaser.GameObjects.Image;
  dust: Phaser.GameObjects.Rectangle[] = [];
  clock = 0;
  readonly reducedSky = matchMedia("(prefers-reduced-motion: reduce)").matches;
  shakeEnabled = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  magic!: Phaser.GameObjects.Graphics;
  weatherLayer!: Phaser.GameObjects.Graphics;
  skyShade!: Phaser.GameObjects.Rectangle;
  preload() {
    this.load.spritesheet("crest", crestSheet, {
      frameWidth: 16,
      frameHeight: 16,
    });
    this.load.image("skyblade", skyblade);
    this.load.spritesheet("kirin", kirin, { frameWidth: 34, frameHeight: 22 });
    this.load.spritesheet("lords", guardians, {
      frameWidth: 64,
      frameHeight: 64,
    });
    [cast0, cast1, allies0, allies1].forEach((url, i) =>
      this.load.spritesheet("cast" + i, url, {
        frameWidth: 224,
        frameHeight: 224,
      }),
    );
    this.load.spritesheet("scenery", scenery, {
      frameWidth: 300,
      frameHeight: 100,
    });
    this.load.spritesheet("sky", sky, { frameWidth: 960, frameHeight: 320 });
    this.load.spritesheet("strike", strike, {
      frameWidth: 224,
      frameHeight: 224,
    });
    this.load.spritesheet("idle", idle, { frameWidth: 320, frameHeight: 320 });
    this.load.spritesheet("hero", actor, { frameWidth: 320, frameHeight: 320 });
    this.load.spritesheet("mob", enemies, {
      frameWidth: 224,
      frameHeight: 224,
    });
  }
  create() {
    for (const name of ["skyblade", "kirin", "crest"])
      this.textures.get(name).setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.back = this.add.image(480, 160, "sky").setDisplaySize(996, 332);
    this.skyShade = this.add.rectangle(480, 160, 960, 320);
    this.mist = this.add.graphics();
    this.weatherLayer = this.add.graphics();
    this.bars = this.add.graphics();
    this.ornaments = this.add.graphics();
    this.allies = [0, 1, 2, 3].map(() =>
      this.add.sprite(0, 0, "cast1", 0).setOrigin(0.5, 0.88),
    );
    this.regalia = this.add.graphics();
    this.crest = this.add
      .image(heroX, ground, "crest")
      .setScale(2.5)
      .setVisible(false);
    this.skyblade = this.add
      .image(heroX, ground, "skyblade")
      .setScale(3)
      .setVisible(false);
    this.pursuit = this.add
      .image(heroX, ground, "skyblade")
      .setScale(1.6)
      .setVisible(false);
    this.steed = this.add
      .sprite(heroX, ground, "kirin")
      .setOrigin(0.44, 1)
      .setScale(4)
      .setVisible(false);
    this.hero = this.add.sprite(heroX, ground, "idle", 0).setOrigin(0.5, 0.9);
    this.guards = [0, 1, 2, 3].map(() => this.add.sprite(0, 0, "mob"));
    this.rear = this.add.sprite(655, 204, "mob");
    this.twin = this.add.sprite(806, 187, "mob").setDisplaySize(162, 162);
    this.twinLabel = this.add
      .text(806, 86, "", {
        fontSize: "14px",
        color: "#ffdda0",
        stroke: "#141a20",
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.aura = this.add.graphics();
    this.mob = this.add.sprite(600, ground, "mob", 0);
    this.magic = this.add.graphics();
    this.label = this.add
      .text(0, 0, "", {
        fontFamily: "sans-serif",
        fontSize: "14px",
        color: "#fff7d2",
        stroke: "#1a262d",
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    for (let i = 0; i < 18; i++)
      this.dust.push(this.add.rectangle(i * 59, 0, 6, 3, 0xffdc78, 0.86));
    this.near = this.add.graphics();
    this.spiritView = spiritArt(this);
    this.trialView = stageTrial(this);
    this.adventureView = defenseArt(this);
    this.bladeArt = this.add.graphics();
    this.weaponArt = this.add.graphics();
  }
  private pending = 0;
  update(_time: number, delta: number) {
    const s = this.state;
    if (!s || document.hidden) return;
    this.pending += delta;
    const interval = refreshMs[s.detailLevel];
    if (this.pending < interval) return;
    delta = this.pending;
    this.pending = 0;
    const minimal = s.detailLevel === 2;
    if (!s.paused) this.clock += delta;
    const f = monster(s),
      p = s.phase;
    const t = s.paused ? 0 : Math.max(0, Math.min(99, Date.now() - s.time));
    if (!s.paused && !s.venture && !s.trial)
      this.scroll += delta * (p < 6 ? 1 : 0.045);
    if (minimal) {
      this.mist.clear();
      this.near.clear();
    } else
      paintDepth(s, this, {
        step: this.scroll,
        clock: this.clock,
        zone: zone(s),
      });
    this.back
      .setTexture(
        s.portal || s.region ? "scenery" : "sky",
        s.portal ? gates[s.portal - 1][2] : s.region ? s.region - 1 : zone(s),
      )
      .setDisplaySize(996, 332).x = 480 + -Math.sin(this.scroll / 2100) * 15;
    this.skyShade.setFillStyle(
      [0x101642, 0x173557, 0x15163b, 0x92cfe9, 0xc1ddd8][weather(s)],
      [0, 0.24, 0.38, 0.18, 0.24][weather(s)],
    );

    if (minimal) this.weatherLayer.clear();
    else paintSky(s, this.weatherLayer, this.reducedSky ? 900 : this.clock);
    const rain = [1, 2].includes(weather(s));

    this.dust.forEach((a, i) => {
      a.setVisible(i < motes[s.detailLevel]);
      if (!a.visible) return;
      a.x =
        (1050 +
          i * 133 -
          ((this.clock / 44) % 1050) +
          Math.sin(this.clock / 620 + i) * 12) %
        1050;
      a.setSize(rain ? 2 : 6, rain ? 18 : 3).setFillStyle(
        rain ? 0xb6eaff : 0xffdc78,
        0.75,
      );
      if (s.region) {
        const tint = [
          0xbadd69, 0xffce93, 0xea8d51, 0xa5f1ff, 0x8affd2, 0xf6bb77, 0xf5ffff,
          0xff8533, 0x90faff, 0xffed96,
        ][s.region - 1];
        const rising = [4, 5, 8, 9, 10].includes(s.region);
        a.setSize(s.region === 1 ? 9 : 4, s.region === 8 ? 9 : 4).setFillStyle(
          tint,
          0.82,
        );
        a.y = (i * 79 + this.clock * (s.region === 7 ? 0.067 : 0.031)) % 300;
        if (rising) a.y = 300 - a.y;
        a.rotation = i + this.clock / 490;
        return;
      }
      if (rain) {
        a.y = (i * 54 + this.clock * 0.32) % 320;
        a.rotation = 0.22;
        return;
      }
      a.y = (i * 51 + this.clock / 50) % 273;
      a.rotation = this.clock / 600 + i;
    });
    this.pose(poseTime(s, t / 100));
    this.ornaments.clear();
    if (s.hp)
      drawGear(
        this.ornaments,
        s,
        0,
        this.hero.x,
        this.hero.y,
        this.reducedSky ? 0 : this.clock,
      );
    this.adventureView(s, this.hero);
    if (s.venture) return;
    if (s.trial) {
      this.spiritView(s, this.hero, 0);
      this.trialView(s, this.hero);
      return;
    }

    this.aura.clear();
    if (boss(s)) {
      if (this.living[0] && !s.enemy) shatter(this, this.mob);
      if (this.living[1] && !s.twin) shatter(this, this.twin);
    }
    this.living[0] = boss(s) && !!s.enemy;
    this.living[1] = boss(s) && !!s.twin;
    this.enemyPose(f, p, t);
    if (boss(s)) {
      if (s.enemy)
        bossAura(this.aura, s, {
          mob: this.mob,
          p: p + t / 100,
          clock: this.clock,
        });
      else this.mob.setAlpha(0);
    }
    this.status(f);
    this.spells(f, p + t / 100);
    this.party(p + t / 100);
    this.spiritView(s, this.hero, s.focusTwin && s.twin ? 806 : this.mob.x);

    this.trialView(s, this.hero);
  }
  party(t: number) {
    const s = this.state;
    this.allies.forEach((a, k) => {
      const id = s.team[k];
      a.setVisible(!!id);
      if (!id) return;
      const i = id - 1,
        aStats = allyStats(s, i);
      const ready = alive(s, id),
        elapsed = aStats.interval - s.cooldown[i];
      const attack =
        ready &&
        ((s.attacks[i] > 0 && elapsed >= 0 && elapsed < 4) || joint(s, id));
      const motion = actionPose(id, elapsed + (t % 1));
      const frame = !ready
        ? 0
        : attack
          ? 3
          : s.cooldown[i] > 0 && s.cooldown[i] < 3
            ? 2
            : t < 6 && Math.floor(t) % 4 < 2
              ? 1
              : 0;
      const spot = position(s, id);
      const x = spot.x + (attack ? motion.step : 0) - this.recoil(id);
      if (this.recoil(id)) a.setTintFill(0xffbd99);
      else a.clearTint();
      a.setTexture("cast" + (1 + Math.floor(i / 4)), (i % 4) + frame * 4)
        .setAlpha(ready ? 1 : 0.38)
        .setAngle(ready ? (attack ? motion.step / 4 : 0) : -50)
        .setDisplaySize(94, 94)
        .setPosition(
          x,
          spot.y -
            (attack
              ? motion.lift
              : ready
                ? Math.sin(this.clock / 390 + id) * 2
                : 0),
        );
      if (ready)
        mantle(
          this.ornaments,
          s,
          i,
          a.x,
          a.y,
          this.reducedSky ? 0 : this.clock,
        );
      if (ready)
        drawGear(
          this.ornaments,
          s,
          id,
          a.x,
          a.y,
          this.reducedSky ? 0 : this.clock,
        );
      this.meter(x, a.y - 79, [health(s, i) / aStats.hp, 0x99ffc5, 54]);
      if (!attack || s.paused) return;
      signatureArt(this.magic, s, id, {
        x,
        y: a.y - 41,
        end: this.aimX(),
        u: motion.u,
        heal: position(s, s.healed && s.team.includes(s.healed) ? s.healed : 0),
      });
    });
  }
  pose(p: number) {
    const step = stride(p, this.clock);
    const s = this.state;
    const attack = p >= 7 && p < 16;
    let frame = Math.floor((p * 8) / 6) % 8;
    if (attack) frame = 8 + frameAt((p - 7) * 100, timings);
    const waiting = (p >= 6 && p < 7) || p >= 16 || !s.hp;
    if (waiting)
      frame = frameAt(this.clock % 1800, [400, 320, 300, 120, 320, 340]);
    const size = 123;
    this.hero
      .setTexture(waiting ? "idle" : "hero", frame)
      .setDisplaySize(size, size);
    const skin = look(s) - 1;
    if (skin !== 1) {
      const pose = waiting ? 0 : attack ? (p < 11 ? 2 : 3) : p % 4 < 2 ? 1 : 0;
      this.hero
        .setTexture("cast" + Math.floor(skin / 4), (skin % 4) + pose * 4)
        .setDisplaySize(137, 137);
    }
    const spot = position(s, 0);
    const weapon = weaponStep(s, p);
    this.hero.y = spot.y - step.lift - weapon.lift;
    this.hero.x = spot.x + step.dx + weapon.advance - this.recoil(0);
    const riding = s.travelForm === 1 && !!s.hp && !s.venture && !s.trial;
    const flying = s.travelForm === 2 && !!s.hp && !s.venture && !s.trial;
    this.skyblade.setVisible(flying);
    const age = s.elapsedTicks - s.lastSwing;
    const chasing = flying && !!s.lastSwing && s.turn % 3 === 0 && age < 5;
    this.pursuit.setVisible(chasing);
    if (flying) {
      this.hero.y -= 22 + Math.round(5 * Math.sin(this.clock / 310));
      this.skyblade.setPosition(this.hero.x, this.hero.y - 4).setAngle(-4);
      if (chasing) {
        const u = (age + 0.5) / 5;
        this.pursuit
          .setPosition(
            this.hero.x + 45 + (this.aimX() - this.hero.x - 45) * u,
            this.hero.y - 60 - Math.sin(u * Math.PI) * 20,
          )
          .setAngle((u - 0.5) * 35);
      }
    }
    this.steed.setVisible(riding);
    if (riding) {
      const stride = Math.floor(this.clock / 120) % 4;
      this.steed.setFrame(stride).setPosition(this.hero.x, spot.y + 4);
      if (s.mutation[s.spirit - 1])
        this.steed.setTint(shades[s.variantKind[s.spirit - 1]]);
      else this.steed.clearTint();
      this.hero.y -= 39 + 2 * (stride % 2);
    }
    this.crest.setVisible(!!s.wornCrest && !!s.hp && !s.venture && !s.trial);
    if (this.crest.visible)
      this.crest
        .setFrame(s.wornCrest - 1)
        .setPosition(
          Math.round(this.hero.x - 62),
          Math.round(this.hero.y - 83 + 4 * Math.sin(this.clock / 310)),
        );
    robe(this.regalia, s, this.hero.x, this.hero.y, this.clock);
    const flight = attack && !waiting ? Math.sin(((p - 7) * Math.PI) / 9) : 0;
    drawBlade(this.bladeArt, s, {
      x: s.venture ? 205 : this.hero.x + 44,
      y: s.venture ? 138 : this.hero.y - 64,
      flight,
      time: this.clock,
    });
    this.hero.angle = s.hp ? step.angle + weapon.angle : -50;
    strikeArt(this.weaponArt, s, {
      p,
      x: s.venture ? 165 : this.hero.x,
      y: s.venture ? 230 : this.hero.y,
      frame,
      skin,
    });
    if (s.phase === 16 && !s.focused && s.hp && !s.paused)
      this.hero.setTint(0xff9285);
    else this.hero.clearTint();
  }
  enemyPose(f: number, p: number, t: number) {
    const s = this.state;
    const size = heights[f];
    const airborne = f === 2 || f === 6;
    const hit = !!s.lastSwing && s.elapsedTicks - s.lastSwing < 2;
    const left = distances[f];
    const x = heroX + left + Math.max(0, 6 - p - t / 100) * (s.twin ? 6 : 27);
    const base = ground - size * 0.5 + [16, 27, 8, 12, 12, 11, 6, 13][f];
    const lift = airborne ? 19 + Math.sin(this.clock / 280) * 6 : 0;
    const swinging =
      !s.casting && !s.interrupted && !(f === 7 && s.round % 4 === 2);
    const lunge =
      swinging && p >= 14 && p <= 16 && s.enemy
        ? Math.sin(((p - 14 + t / 100) * Math.PI) / 3)
        : 0;
    this.mob
      .setTexture(
        swinging && s.enemy && p >= 14 && p <= 16 ? "strike" : "mob",
        f,
      )
      .setDisplaySize(size, size);
    if (
      s.nightRun ||
      s.raidTicks ||
      ((s.portal || s.region) && boss(s)) ||
      spiritIndex(s) >= 0
    ) {
      const pose =
        swinging && p >= 12 && p <= 16
          ? p < 15
            ? 2
            : 3
          : Math.floor(this.clock / 380) % 2;
      this.mob
        .setTexture(
          "lords",
          (s.portal
            ? gates[s.portal - 1][3]
            : s.nightRun
              ? 4
              : s.raidTicks
                ? 8
                : s.region
                  ? s.region - 1
                  : spiritIndex(s)) *
            4 +
            pose,
        )
        .setDisplaySize(size, size);
    }
    const dest = position(s, p >= 16 ? s.focused : incomingTarget(s));
    this.guards.forEach((sprite, i) => {
      const shadow = boss(s) && f === 7 && s.phaseBoss >= 2;
      sprite.setAlpha(shadow ? 0.7 : 1);
      if (shadow) sprite.setTint(0xb68aff);
      else sprite.clearTint();
      const id = shadow
        ? f
        : elite(s)
          ? [5, 2, 4, 6][i]
          : boss(s)
            ? f === 3
              ? 0
              : 6
            : i >= 2
              ? i === 2
                ? 2
                : 6
              : route(s, stages)[(s.wave + 1 + i) % 3];
      const shoot = p >= 14 && p <= 16 && volley(s, i);
      const side = i % 2;
      const x = [659, 757, 659, 757][i] + Math.max(0, 6 - p - t / 100) * 9;
      const airborne = id === 2 || id === 6;
      const y =
        (i >= 2 ? 100 : airborne ? 211 : 229) -
        side * 2 +
        (airborne ? 5 * Math.sin(this.clock / 420 + i) : 0);
      const dive =
        i === 3 &&
        elite(s) &&
        (p < 16 ? raid(s) : s.rivalTurn > 0 && s.rivalTurn % 2 === 0) &&
        !this.reducedSky;
      const arc = sortie(p + t / 100, x, Math.max(44, dest.x - 45));
      const width = heights[id] * (shadow ? 0.48 : 0.68);
      sprite
        .setVisible(s.flank[i] > 0)
        .setTexture(shoot ? "strike" : "mob", id)
        .setDisplaySize(width, width)
        .setPosition(
          dive
            ? arc.x
            : (boss(s)
                ? (s.twin ? [674, 674, 893, 710] : [687, 784, 706, 814])[i]
                : x) +
                (hit ? 5 : 0) -
                (shoot ? 8 : 0),
          dive
            ? y + (dest.y - 42 - y) * arc.k - arc.lift
            : s.twin && i === 1
              ? 100
              : s.twin && i === 2
                ? 114
                : y,
        );
    });
    this.rear.setVisible(!!rearLimit(s));
    if (this.rear.visible) {
      const next = route(s, stages)[s.wave + 1],
        size = heights[next] * 0.71;
      this.rear
        .setFrame(next)
        .setDisplaySize(size, size)
        .setPosition(
          866 + (p === 12 ? 8 : 0),
          next === 2 || next === 6 ? 177 : 226,
        );
    }
    this.mob.setPosition(
      x +
        (hit ? 9 : 0) -
        lunge *
          (airborne
            ? 5
            : this.reducedSky
              ? 20
              : Math.min(155, x - dest.x - 90)),
      base - lift - lunge * 9,
    );
    this.mob.angle = (f === 3 ? -9 : f === 6 ? -38 : -5) * lunge;
    this.mob.setAlpha(
      s.enemy
        ? 1
        : p < 12 || s.flank.some(Boolean)
          ? 0
          : Math.max(0, 1 - (p - 12 + t / 100) / 4),
    );
    if (hit && p === 12) this.mob.setTintFill(0xffefb3);
    else this.mob.clearTint();
  }
  // 按同一逻辑时钟推进弧光和反击预兆，暂停与后台恢复时不补放过期特效。
  spells(f: number, t: number) {
    const g = this.magic.clear(),
      s = this.state;
    drawArray(g, s);
    const zone = field(s);
    if (zone && t < 16) {
      for (const id of membersOnField(s)) {
        if (s.front[id] !== zone.row || (id && !alive(s, id))) continue;
        const spot = position(s, id),
          color = zoneColors[zone.kind];
        g.fillStyle(color, 0.21).fillEllipse(spot.x, spot.y, 83, 20);
        g.lineStyle(2, color).strokeEllipse(spot.x, spot.y, 83, 20);
        if (t >= 12)
          g.strokeEllipse(
            spot.x,
            spot.y,
            83 + (16 - t) * 14,
            20 + (16 - t) * 4,
          );
      }
    }
    const mark = this.guards[marked(s)];
    if (mark) g.lineStyle(3, 0xffdd69).strokeCircle(mark.x, mark.y, 37);
    if (s.coverTicks || s.tauntTicks) {
      const pt = position(s, s.tauntTicks ? s.tauntId : s.coverId);
      g.lineStyle(3, s.tauntTicks ? 0xff8652 : 0x7feaff).strokeEllipse(
        pt.x,
        pt.y - 44,
        84,
        106,
      );
    }
    if (
      s.casting ||
      s.sealNext ||
      (elite(s) && s.flank[1] && s.rivalTurn % 3 === 2)
    ) {
      const caster = s.sealNext
        ? this.hero
        : s.casting
          ? this.mob
          : this.guards[1];
      const cx = caster.x,
        cy = caster.y - (caster === this.hero ? 46 : 0);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + (this.reducedSky ? 0 : this.clock / 260);
        g.fillStyle(s.sealNext ? 0x80ffe5 : 0xdca4ff).fillRect(
          cx + Math.cos(a) * 40,
          cy + Math.sin(a) * 28,
          6,
          6,
        );
      }
    }
    floatTreasures(g, s, this.clock);
    if (this.steed.visible && s.mutation[s.spirit - 1]) {
      const tone = shades[s.variantKind[s.spirit - 1]];
      g.lineStyle(3, tone, 0.9).strokeEllipse(
        this.steed.x,
        this.steed.y,
        116,
        18,
      );
      g.fillStyle(tone).fillRect(this.steed.x - 4, this.steed.y - 32, 9, 9);
    }
    if (s.uniteTicks) {
      const cx = this.hero.x,
        cy = this.hero.y - 50;
      const color = s.mutation[s.spirit - 1]
        ? shades[s.variantKind[s.spirit - 1]]
        : 0xffdb78;
      g.lineStyle(2, color, 0.8).strokeEllipse(cx, cy, 105, 118);
      for (let j = 0; j < 6; j++) {
        const angle = (j * Math.PI) / 3 + this.clock / 400;
        g.fillStyle(color).fillRect(
          Math.round(cx + 53 * Math.cos(angle)) - 3,
          Math.round(cy + 59 * Math.sin(angle)) - 3,
          6,
          6,
        );
      }
      drawBeast(g, s, cx, cy - 61);
    }
    if (s.paused) return;
    drawDuet(g, s, t);
    const targetX = this.aimX();
    drawTechnique(g, s, this.hero.x, targetX, t % 1);
    const swing = s.elapsedTicks - s.lastSwing + (t % 1);
    const target = t >= 16 ? s.focused : incomingTarget(s);
    const spot = position(s, target);
    const heroX = spot.x;
    if (t >= 12 && t < 16 && s.enemy && s.team.some(Boolean))
      g.lineStyle(3, 0xff9061).strokeEllipse(spot.x, spot.y, 68, 15);
    this.guards.forEach((a, i) => {
      if (!a.visible) return;
      if (t >= 11 && t < 13)
        g.lineStyle(2, 0xa1fffa, 0.68).lineBetween(
          this.hero.x + 40,
          210,
          a.x,
          a.y,
        );
      if (t >= 14 && t < 16.5 && volley(s, i)) {
        const u = Math.min(1, (t - 14) / 2);
        g.fillStyle(0xffab49).fillCircle(
          a.x + (heroX - a.x) * u,
          a.y + (spot.y - 40 - a.y) * u,
          6,
        );
      }
    });
    if (s.ward)
      g.lineStyle(4, 0x80ecff).strokeEllipse(this.mob.x, 178, 186, 184);
    if (f === 7 && s.round % 4 === 2 && !s.interrupted)
      g.lineStyle(4, 0xff713f).strokeEllipse(heroX, ground, 124, 22);
    if (
      s.usingArt &&
      s.turn &&
      s.turn === s.lastInvocation &&
      swing >= 0 &&
      swing < 3
    ) {
      const hue = [0xff914f, 0x78e6ff, 0x8bffaf][
        Math.floor((s.scrolls[s.usingArt - 1] - 1) / 9)
      ];
      for (let n = 0; n < 3; n++)
        g.lineStyle(3, hue, (15 - t) / 3).strokeEllipse(
          this.mob.x,
          210,
          36 + swing * 32 + n * 25,
          80 - n * 17,
        );
    }
    drawPath(g, s, this.hero.x, this.mob.x, t);
    const tier = s.skill[0];
    // 装备品阶随角色显示，功法层数改变杖气的重数。
    const [weapon, armor, jewel] = s.worn;
    const colors = [0xb4ffed, 0x79ffa8, 0x89d5ff, 0xffd479];
    if (!s.uniteTicks && s.spirit && !this.steed.visible)
      drawBeast(
        g,
        s,
        this.hero.x - 56 + Math.max(0, 1 - Math.abs(t - 11) / 2) * 150,
        137 + Math.sin(this.clock / 300) * 7,
      );
    else if (s.pet && !s.spirit) {
      const x = this.hero.x - 48 + Math.max(0, 1 - Math.abs(t - 11) / 2) * 150,
        y = 136 + Math.sin(this.clock / 300) * 8;
      g.fillStyle(0xcffffb)
        .fillCircle(x, y, 12)
        .fillTriangle(x - 11, y, x - 12, y - 18, x, y - 8)
        .fillTriangle(x + 11, y, x + 12, y - 18, x, y - 8);
      g.fillStyle(0x112838).fillRect(x + 3, y - 4, 4, 5);
    }
    if (
      s.inner === 0 &&
      t >= 12 &&
      t < 14 &&
      (s.meridian || s.school.includes(6))
    )
      for (let i = 0; i < 5; i++)
        g.lineStyle(3, 0xafecff).lineBetween(
          this.mob.x - 50 + i * 15,
          95,
          this.mob.x + i * 10,
          224,
        );
    if (armor)
      g.lineStyle(2, colors[armor], 0.75).strokeEllipse(
        this.hero.x,
        ground,
        96,
        16,
      );
    for (let i = 0; i < jewel; i++) {
      const angle = this.clock / 460 + (i * 2 * Math.PI) / jewel;
      g.fillStyle(colors[jewel], 0.9).fillCircle(
        this.hero.x + Math.sin(angle) * 52,
        ground - 32 + 14 * Math.cos(angle),
        3,
      );
    }
    if (s.lastSwing && swing < 2) {
      const x =
        tier < 3
          ? this.hero.x + 79
          : this.hero.x +
            62 +
            ((this.rear.visible ? 685 : targetX) - this.hero.x - 76) *
              Math.min(1, swing / (this.rear.visible ? 1.5 : 1));
      for (let i = 0; i < 1 + Math.min(2, Math.floor(tier / 3)); i++) {
        g.lineStyle(4, colors[weapon], Math.min(1, 2 - swing)).beginPath();
        g.arc(x - i * 15, 216, 32 + tier * 2, -1.2, 1.2).strokePath();
      }
    }
    if (
      !s.enemy ||
      t < 13 ||
      t > 17 ||
      s.casting ||
      s.interrupted ||
      (f === 7 && s.round % 4 === 2)
    )
      return;
    const x = this.mob.x,
      progress = Math.min(1, (t - 13) / 3);
    if (s.region && boss(s)) {
      localAttack(g, s, x, heroX, progress);
      return;
    }
    if (f === 3 || f === 7) {
      const c = f === 3 ? 0xffe177 : 0xff833e;
      g.lineStyle(3, c).strokeEllipse(heroX, ground, 93 * progress, 18);
      if (f === 3) {
        for (let j = 0; j < 3; j++)
          if (progress > j * 0.26)
            g.strokeEllipse(heroX, ground, 48 + j * 42, 12 + 6 * j);
        if (t >= 15.5) g.fillStyle(c, 0.6).fillRect(heroX - 14, 110, 28, 157);
      } else {
        g.lineStyle(7, c)
          .beginPath()
          .arc(455, 170, 88, 0.3, Math.PI * progress + 0.31)
          .strokePath();
      }
    } else if (f === 4) {
      for (let j = 0; j < 6; j++)
        g.fillStyle(0x89775e).fillRect(
          x - 170 * progress + j * 8,
          ground - 10 - Math.sin(progress * Math.PI) * j * 7,
          12,
          12,
        );
    } else if (f === 1 && progress > 0.55) {
      for (let j = 0; j < 3; j++)
        g.lineStyle(3, 0xe4caff).lineBetween(
          heroX + j * 10,
          185,
          heroX - 29 + j * 10,
          226,
        );
    } else if (f === 6 || f === 2 || f === 0 || f === 5) {
      const px = x + (heroX - x) * progress;
      if (f === 5 || f === 0) {
        for (let j = -1; j <= 1; j++)
          g.fillStyle(f === 5 ? 0xff483d : 0xa4ff40).fillEllipse(
            px,
            209 + j * progress * 36,
            26,
            9,
          );
        return;
      }
      g.fillStyle(
        f === 6 ? 0x86ffee : f === 2 ? 0xff7939 : 0xffdb62,
      ).fillCircle(px, 209, 10);
      g.fillStyle(0xfff2b1).fillCircle(px, 209, 5);
    }
  }
  status(f: number) {
    const s = this.state,
      g = this.bars.clear();
    this.guards.forEach((a, i) => {
      if (a.visible && a.y > 220)
        g.fillStyle(0x081e20, 0.35).fillEllipse(a.x, ground, 64, 10);
      if (a.visible && elite(s))
        g.fillStyle([0x68ff94, 0xd579ff, 0xf5bb58, 0xff5d74][i]).fillRect(
          a.x - 4,
          a.y - 57,
          8,
          8,
        );
      if (a.visible)
        this.meter(a.x, a.y - 43, [s.flank[i] / guardHP(s), 0xffb44e, 46]);
    });
    this.twin.setVisible(!!s.twin);
    this.twinLabel.setVisible(!!s.twin);
    if (s.twin) {
      const attack = s.phase >= 14 && s.phase <= 16;
      const id = f === 3 ? 7 : 3;
      this.twin
        .setTexture(attack ? "strike" : "mob", id)
        .setX(attack ? 779 : 806);
      this.twinLabel.setText(
        (s.focusTwin || !s.enemy ? "◆ " : "") +
          foes[id] +
          " " +
          s.twin +
          (s.twinRound === 3 ? (id === 7 ? " 重斩" : " 治疗") : ""),
      );
      this.meter(806, 102, [s.twin / twinLimit(s), 0xffbd60, 122]);
    }
    this.label.setVisible(!!s.enemy);
    paintReaction(s, g, this.mob.x);
    if (this.rear.visible)
      this.meter(this.rear.x, this.rear.y - 48, [
        1 - s.pierced / danger({ ...s, wave: s.wave + 1 }).hp,
        0xff795a,
        60,
      ]);
    const y = Math.max(35, Math.min(110, this.mob.y - heights[f] * 0.48));
    this.label
      .setText(
        (boss(s)
          ? s.furious || s.round >= 18
            ? "狂暴 · "
            : f === 7 && s.phaseBoss >= 2
              ? "化影 · "
              : "首领 · "
          : elite(s)
            ? "精英 · "
            : "") +
          (forecast(s) && s.phase < 16 ? forecast(s) + " · " : "") +
          auraName(s) +
          (s.portal && boss(s)
            ? (s.palace ? "宫主 · " : "") + gates[s.portal - 1][1]
            : s.nightRun
              ? "月蚀夜魇"
              : s.raidTicks
                ? "沧海龙尊"
                : spiritIndex(s) >= 0
                  ? lords[spiritIndex(s)][0] + " · " + gateName(s.peak)
                  : s.region && boss(s)
                    ? (clash(s) === 0
                        ? "妖王 · "
                        : clash(s) === 4
                          ? "魔将 · "
                          : "") + lords[s.region - 1][0]
                    : foes[f]) +
          "  " +
          s.enemy +
          "/" +
          danger(s).hp,
      )
      .setPosition(Math.min(this.mob.x, 560), y - 14);
    for (const x of [this.hero.x, this.mob.x])
      g.fillStyle(0x081e20, 0.38).fillEllipse(x, ground, 87, 12);
    this.meter(this.hero.x, position(s, 0).y - 102, [
      s.inner / 100,
      0x86c4ff,
      84,
    ]);
    this.meter(this.hero.x, position(s, 0).y - 110, [
      s.hp / stats(s).hp,
      0x64edb1,
      84,
    ]);
    if (s.enemy)
      this.meter(this.mob.x, y, [
        s.enemy / danger(s).hp,
        0xff795a,
        boss(s) ? 148 * Math.min(1, (s.phase + 1) / 6) : 80,
      ]);
  }
  meter(x: number, y: number, [v, c, w]: number[]) {
    this.bars.fillStyle(0x12252b).fillRect(x - w / 2 - 2, y - 2, w + 4, 9);
    this.bars.fillStyle(c).fillRect(x - w / 2, y, w * v, 5);
  }
  effect(e: Event) {
    if (!this.mob) return;
    const hit = impact(e);
    if (e.type === "hurt" && e.amount)
      this.struck = { tick: this.state.elapsedTicks, id: e.target || 0 };
    const side = e.side === undefined ? undefined : this.guards[e.side];
    if (
      this.state.detailLevel !== 2 &&
      hit.crit &&
      this.shakeEnabled &&
      !this.state.paused
    )
      this.cameras.main.shake(90, 0.003, false);
    if (
      e.type === "hit" &&
      !e.actor &&
      this.state.path === 6 &&
      this.state.charges % 4 === 0
    )
      this.spark(this.mob.x, 190, 0xff842c);
    if (e.type === "hit")
      this.spark(
        side?.x ?? this.mob.x - 32,
        side?.y ?? 209,
        hit.crit ? 0xffc54d : 0x9ffff2,
      );
    const victim = e.target
      ? this.allies[this.state.team.indexOf(e.target)]?.x
      : undefined;
    if (e.type === "hurt")
      this.spark(victim ?? this.hero.x + 20, 217, 0xffb759);
    if (e.type === "finish" || e.type === "win") {
      if (this.state.detailLevel !== 2) knockout(this, this.mob.x);
      this.reward();
      const style = dropStyle(this.state, e);
      if (style && this.state.detailLevel !== 2)
        illuminate(this, this.mob.x, style);
    }
    if (!this.state.numbers || !["hit", "hurt"].includes(e.type)) return;
    const x =
      e.type === "hit"
        ? side
          ? side.x
          : this.state.twin && (this.state.focusTwin || !this.state.enemy)
            ? 806
            : this.mob.x
        : (victim ?? this.hero.x);
    const offset = e.actor ? this.state.team.indexOf(e.actor) * 56 - 76 : -24;
    const y = side ? side.y - 18 : e.actor ? 134 - (e.actor % 2) * 26 : 175;
    const text = this.add.text(
      x + offset,
      y,
      e.amount
        ? (e.actor
            ? [
                "",
                "枪",
                "伞",
                "弓",
                "符",
                "霜",
                "音",
                "玉",
                "影",
                "盾",
                "蛊",
                "剑",
                "幻",
              ][e.actor]
            : "") +
            (e.critical ? (e.actor ? "✦" : "暴击 ") : "") +
            "−" +
            e.amount
        : "化解",
      {
        fontFamily: "sans-serif",
        fontSize: hit.size + "px",
        fontStyle: hit.crit ? "bold" : "normal",
        color: hit.color,
        stroke: "#351e24",
        strokeThickness: 4,
      },
    );
    if (hit.crit)
      this.tweens.add({
        targets: text,
        scale: 1.23,
        yoyo: true,
        duration: 110,
      });
    this.tweens.add({
      targets: text,
      x: x + offset + (e.actor ? (e.actor % 2 ? 24 : -24) : 10),
      ease: "Quad.out",
      y: y - (e.actor ? 40 : 60),
      alpha: 0,
      duration: 720,
      onComplete: () => text.destroy(),
    });
  }
  ascend() {
    ascendArt(this, this.hero, this.state);
  }
  reward() {
    if (this.state.detailLevel === 2) return;
    if (!this.mob) return;
    for (let i = 0; i < 5; i++) {
      const orb = this.add.rectangle(
        this.mob.x + Math.random() * 50,
        225 + Math.random() * 20,
        7,
        7,
        i % 2 ? 0xffd15a : 0x8cfff8,
      );
      this.tweens.add({
        targets: orb,
        x: heroX,
        y: 200,
        delay: 60 * i,
        duration: 450,
        ease: "Sine.in",
        onComplete: () => orb.destroy(),
      });
    }
  }
  spark(x: number, y: number, c: number) {
    for (let i = 0; i < [10, 5, 0][this.state.detailLevel]; i++) {
      const a = i * 0.628,
        bit = this.add.rectangle(x, y, 12, 4, c).setRotation(a);
      this.tweens.add({
        targets: bit,
        x: x + Math.cos(a) * 47,
        y: y + Math.sin(a) * 43,
        alpha: 0,
        duration: 290,
        onComplete: () => bit.destroy(),
      });
    }
  }
}
export function launch(s: State) {
  const scene = new Battle();
  scene.state = s;
  new Phaser.Game({
    type: Phaser.CANVAS,
    width: 960,
    height: 320,
    parent: "game",
    scene: [scene],
    audio: { noAudio: true },
    banner: false,
    backgroundColor: "#143941",
    render: { roundPixels: true },
  });
  return scene;
}
