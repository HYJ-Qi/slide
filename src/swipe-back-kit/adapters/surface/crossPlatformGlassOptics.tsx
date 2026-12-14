import React, { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import type { SwipeEdge } from '../../core/types';

/**
 * Outer HDR-like luminous white halo extending beyond the glass pill bounds.
 * Isolated inside the cross-platform adapter so `AppleNativeGlassSurface` stays 100% pure.
 */
export function GlassOuterHalo({
  width,
  height,
  borderRadius,
  isArmed,
}: {
  width: number;
  height: number;
  borderRadius: number;
  isArmed: boolean;
}) {
  const haloId = useId();
  const pad = 14;
  const totalW = width + pad * 2;
  const totalH = height + pad * 2;

  return (
    <Svg
      width={totalW}
      height={totalH}
      viewBox={`0 0 ${totalW} ${totalH}`}
      style={[styles.haloLayer, { top: -pad, left: -pad }]}
      pointerEvents="none"
    >
      <Defs>
        <RadialGradient id={haloId} cx="50%" cy="50%" r="50%">
          <Stop
            offset="0.52"
            stopColor="#FFFFFF"
            stopOpacity={isArmed ? '0.62' : '0.20'}
          />
          <Stop
            offset="0.76"
            stopColor="#FFFFFF"
            stopOpacity={isArmed ? '0.30' : '0.08'}
          />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect
        x={0}
        y={0}
        width={totalW}
        height={totalH}
        rx={borderRadius + pad}
        fill={`url(#${haloId})`}
      />
    </Svg>
  );
}

/**
 * Inner Fresnel meniscus refraction + top-left specular crescent +
 * opposite caustic arc + armed white core underglow.
 */
export function GlassInnerOptics({
  width,
  height,
  borderRadius,
  isArmed,
  isDark,
}: {
  width: number;
  height: number;
  borderRadius: number;
  isArmed: boolean;
  isDark: boolean;
}) {
  const meniscusId = useId();
  const domeId = useId();
  const topArcId = useId();
  const bottomArcId = useId();
  const coreGlowId = useId();

  return (
    <Svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      <Defs>
        {/* Crystal-clear center tapering into luminous Fresnel glass meniscus near edges */}
        <RadialGradient id={meniscusId} cx="50%" cy="50%" r="52%">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <Stop offset="0.56" stopColor="#FFFFFF" stopOpacity="0" />
          <Stop
            offset="0.82"
            stopColor="#FFFFFF"
            stopOpacity={isArmed ? '0.28' : '0.14'}
          />
          <Stop
            offset="1"
            stopColor="#FFFFFF"
            stopOpacity={isArmed ? '0.56' : '0.32'}
          />
        </RadialGradient>

        {/* Top liquid dome reflection */}
        <LinearGradient id={domeId} x1="0" y1="0" x2="0" y2="1">
          <Stop
            offset="0"
            stopColor="#FFFFFF"
            stopOpacity={isArmed ? '0.72' : isDark ? '0.38' : '0.56'}
          />
          <Stop
            offset="0.55"
            stopColor="#FFFFFF"
            stopOpacity={isArmed ? '0.16' : '0.07'}
          />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </LinearGradient>

        {/* Tapered primary top-left specular crescent */}
        <LinearGradient id={topArcId} x1="0" y1="0" x2="1" y2="0.4">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <Stop
            offset="0.35"
            stopColor="#FFFFFF"
            stopOpacity={isArmed ? '1' : '0.92'}
          />
          <Stop
            offset="0.72"
            stopColor="#FFFFFF"
            stopOpacity={isArmed ? '0.88' : '0.68'}
          />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </LinearGradient>

        {/* Tapered opposite bottom-right caustic exit highlight */}
        <LinearGradient id={bottomArcId} x1="0" y1="1" x2="1" y2="0.5">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <Stop
            offset="0.5"
            stopColor="#FFFFFF"
            stopOpacity={isArmed ? '0.96' : '0.66'}
          />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </LinearGradient>

        {/* Subtle centered white underglow bloom when armed */}
        <RadialGradient id={coreGlowId} cx="50%" cy="50%" r="50%">
          <Stop
            offset="0"
            stopColor="#FFFFFF"
            stopOpacity={isArmed ? '0.32' : '0.04'}
          />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </RadialGradient>
      </Defs>

      {/* Armed core bloom */}
      <Circle
        cx={width / 2}
        cy={height / 2}
        r={Math.min(width, height) * 0.48}
        fill={`url(#${coreGlowId})`}
      />

      {/* Fresnel edge meniscus */}
      <Rect
        x={0}
        y={0}
        width={width}
        height={height}
        rx={borderRadius}
        fill={`url(#${meniscusId})`}
      />

      {/* Top dome wet gloss */}
      <Rect
        x={4}
        y={2}
        width={Math.max(0, width - 8)}
        height={Math.max(0, height * 0.44)}
        rx={Math.max(0, borderRadius - 4)}
        fill={`url(#${domeId})`}
      />

      {/* Top-left bright specular arc */}
      <Path
        d={`M ${width * 0.14} ${height * 0.34} A ${width * 0.43} ${height * 0.43} 0 0 1 ${width * 0.80} ${height * 0.16}`}
        stroke={`url(#${topArcId})`}
        strokeWidth={isArmed ? 2.4 : 1.8}
        strokeLinecap="round"
        fill="none"
      />

      {/* Bottom-right caustic refraction arc */}
      <Path
        d={`M ${width * 0.24} ${height * 0.88} A ${width * 0.42} ${height * 0.42} 0 0 0 ${width * 0.87} ${height * 0.56}`}
        stroke={`url(#${bottomArcId})`}
        strokeWidth={isArmed ? 2.0 : 1.4}
        strokeLinecap="round"
        fill="none"
      />

      {/* Crisp inner white rim */}
      <Rect
        x={1}
        y={1}
        width={Math.max(0, width - 2)}
        height={Math.max(0, height - 2)}
        rx={Math.max(0, borderRadius - 1)}
        stroke={isArmed ? 'rgba(255,255,255,0.98)' : 'rgba(255,255,255,0.86)'}
        strokeWidth={isArmed ? 1.5 : 1.1}
        fill="none"
      />
    </Svg>
  );
}

/**
 * Optical Bezier highlights & luminous white outer halo for the curved edge pull-out.
 */
export function GlassCurveOptics({
  edge,
  width,
  height,
  isArmed,
  isDark,
}: {
  edge: SwipeEdge;
  width: number;
  height: number;
  isArmed: boolean;
  isDark: boolean;
}) {
  const fillId = useId();
  const sheenId = useId();

  const curvePath =
    edge === 'left'
      ? `M 0 0 C 0 ${height * 0.24}, ${width} ${height * 0.27}, ${width} ${height * 0.5} C ${width} ${height * 0.73}, 0 ${height * 0.76}, 0 ${height} Z`
      : `M ${width} 0 C ${width} ${height * 0.24}, 0 ${height * 0.27}, 0 ${height * 0.5} C 0 ${height * 0.73}, ${width} ${height * 0.76}, ${width} ${height} Z`;

  const rimPath =
    edge === 'left'
      ? `M 1 2 C 2 ${height * 0.24}, ${width - 1} ${height * 0.27}, ${width - 1} ${height * 0.5} C ${width - 1} ${height * 0.73}, 2 ${height * 0.76}, 1 ${height - 2}`
      : `M ${width - 1} 2 C ${width - 2} ${height * 0.24}, 1 ${height * 0.27}, 1 ${height * 0.5} C 1 ${height * 0.73}, ${width - 2} ${height * 0.76}, ${width - 1} ${height - 2}`;

  const upperSpecularPath =
    edge === 'left'
      ? `M 4 ${height * 0.19} C ${width * 0.45} ${height * 0.27}, ${width - 3} ${height * 0.34}, ${width - 3} ${height * 0.50}`
      : `M ${width - 4} ${height * 0.19} C ${width * 0.55} ${height * 0.27}, 3 ${height * 0.34}, 3 ${height * 0.50}`;

  const lowerCausticPath =
    edge === 'left'
      ? `M ${width - 3} ${height * 0.52} C ${width - 3} ${height * 0.67}, ${width * 0.45} ${height * 0.74}, 4 ${height * 0.82}`
      : `M 3 ${height * 0.52} C 3 ${height * 0.67}, ${width * 0.55} ${height * 0.74}, ${width - 4} ${height * 0.82}`;

  return (
    <Svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={styles.curveSvg}
      pointerEvents="none"
    >
      <Defs>
        <LinearGradient
          id={fillId}
          x1={edge === 'left' ? '0' : '1'}
          y1="0.2"
          x2={edge === 'left' ? '1' : '0'}
          y2="0.8"
        >
          <Stop
            offset="0"
            stopColor="#FFFFFF"
            stopOpacity={isArmed ? '0.18' : '0.08'}
          />
          <Stop
            offset="0.58"
            stopColor="#FFFFFF"
            stopOpacity={isArmed ? '0.32' : '0.18'}
          />
          <Stop
            offset="1"
            stopColor="#FFFFFF"
            stopOpacity={isArmed ? '0.52' : '0.34'}
          />
        </LinearGradient>

        <LinearGradient id={sheenId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <Stop
            offset="0.5"
            stopColor="#FFFFFF"
            stopOpacity={isArmed ? '1' : '0.90'}
          />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </LinearGradient>
      </Defs>

      {/* Soft outer white luminous halo along the Bezier contour */}
      <Path
        d={rimPath}
        stroke={isArmed ? 'rgba(255, 255, 255, 0.52)' : 'rgba(255, 255, 255, 0.24)'}
        strokeWidth={isArmed ? 13 : 8}
        strokeLinecap="round"
        fill="none"
      />

      {/* Meniscus glass fill */}
      <Path d={curvePath} fill={`url(#${fillId})`} />

      {/* Subtle neutral edge contrast hairline so light pages stay crisp */}
      <Path
        d={rimPath}
        stroke={isDark ? 'rgba(255, 255, 255, 0.45)' : 'rgba(15, 23, 42, 0.12)'}
        strokeWidth={isArmed ? 2.2 : 1.7}
        strokeLinecap="round"
        fill="none"
      />

      {/* Crisp bright white outer specular rim */}
      <Path
        d={rimPath}
        stroke={isArmed ? 'rgba(255, 255, 255, 0.98)' : 'rgba(255, 255, 255, 0.88)'}
        strokeWidth={isArmed ? 1.5 : 1.1}
        strokeLinecap="round"
        fill="none"
      />

      {/* Dual-arc specular highlights */}
      <Path
        d={upperSpecularPath}
        stroke={`url(#${sheenId})`}
        strokeWidth={isArmed ? 2.4 : 1.8}
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d={lowerCausticPath}
        stroke={`url(#${sheenId})`}
        strokeWidth={isArmed ? 1.8 : 1.3}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  haloLayer: {
    position: 'absolute',
    zIndex: 0,
  },
  curveSvg: {
    position: 'absolute',
    top: 0,
    left: 0,
    overflow: 'visible',
  },
});
