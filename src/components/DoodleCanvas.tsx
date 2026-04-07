"use client";

import { useRef, useState, useEffect, forwardRef, useImperativeHandle } from "react";
import { Stage, Layer, Image as KonvaImage, Line, Text as KonvaText } from "react-konva";
import type Konva from "konva";
import {
  type DoodleElement,
  type LineElement,
  type StampElement,
  type TextElement,
  type PenType,
} from "@/lib/doodle-types";

type Props = {
  baseImage: string;
  width: number;
  height: number;
  // ツール状態
  tool: "pen" | "stamp" | "text" | "select";
  penType: PenType;
  penColor: string;
  penWidth: number;
  selectedStamp: string | null;
  textInput: string;
  textSize: number;
  textColor: string;
  textOutline: "none" | "white" | "black";
  // 要素管理
  elements: DoodleElement[];
  onElementsChange: (elements: DoodleElement[]) => void;
  onTextPlaced?: () => void;
  onStampPlaced?: () => void;
};

export type DoodleCanvasHandle = {
  exportImage: () => string;
  placeTextAtCenter: () => void;
};

let idCounter = 0;
const genId = () => `el_${Date.now()}_${idCounter++}`;

export const DoodleCanvas = forwardRef<DoodleCanvasHandle, Props>(function DoodleCanvas(
  {
    baseImage,
    width,
    height,
    tool,
    penType,
    penColor,
    penWidth,
    selectedStamp,
    textInput,
    textSize,
    textColor,
    textOutline,
    elements,
    onElementsChange,
    onTextPlaced,
    onStampPlaced,
  },
  ref
) {
  const stageRef = useRef<Konva.Stage>(null);
  const isDrawingRef = useRef(false);
  const [bgImage, setBgImage] = useState<HTMLImageElement | null>(null);

  // 背景画像をロード
  useEffect(() => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => setBgImage(img);
    img.src = baseImage;
  }, [baseImage]);

  // 親コンポーネントから呼べるメソッド
  useImperativeHandle(ref, () => ({
    exportImage: () => {
      if (!stageRef.current) return "";
      return stageRef.current.toDataURL({ pixelRatio: 2 });
    },
    placeTextAtCenter: () => {
      if (!textInput.trim()) return;
      const newText: TextElement = {
        id: genId(),
        type: "text",
        text: textInput,
        x: width / 2,
        y: height / 2,
        fontSize: textSize,
        color: textColor,
        outline: textOutline,
        rotation: 0,
      };
      onElementsChange([...elements, newText]);
      onTextPlaced?.();
    },
  }), [textInput, width, height, textSize, textColor, textOutline, elements, onElementsChange, onTextPlaced]);

  const handlePointerDown = (e: Konva.KonvaEventObject<PointerEvent | MouseEvent | TouchEvent>) => {
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;

    if (tool === "pen") {
      isDrawingRef.current = true;
      const newLine: LineElement = {
        id: genId(),
        type: "line",
        penType,
        color: penColor,
        width: penWidth,
        points: [pos.x, pos.y],
      };
      onElementsChange([...elements, newLine]);
    } else if (tool === "stamp" && selectedStamp) {
      const newStamp: StampElement = {
        id: genId(),
        type: "stamp",
        emoji: selectedStamp,
        x: pos.x,
        y: pos.y,
        size: 64,
        rotation: 0,
      };
      onElementsChange([...elements, newStamp]);
      onStampPlaced?.();
    } else if (tool === "text" && textInput.trim()) {
      const newText: TextElement = {
        id: genId(),
        type: "text",
        text: textInput,
        x: pos.x,
        y: pos.y,
        fontSize: textSize,
        color: textColor,
        outline: textOutline,
        rotation: 0,
      };
      onElementsChange([...elements, newText]);
      onTextPlaced?.();
    }
  };

  const handlePointerMove = (e: Konva.KonvaEventObject<PointerEvent | MouseEvent | TouchEvent>) => {
    if (!isDrawingRef.current || tool !== "pen") return;
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;

    const lastEl = elements[elements.length - 1];
    if (lastEl?.type === "line") {
      const updated = [...elements];
      updated[updated.length - 1] = {
        ...lastEl,
        points: [...lastEl.points, pos.x, pos.y],
      };
      onElementsChange(updated);
    }
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
  };

  const renderLine = (line: LineElement) => {
    const isEraser = line.penType === "eraser";
    const isNeon = line.penType === "neon";
    const isEdge = line.penType === "edge";

    if (isEdge) {
      // フチペン: 太い白を下に、細い色を上に
      return (
        <>
          <Line
            key={`${line.id}-edge`}
            points={line.points}
            stroke="#FFFFFF"
            strokeWidth={line.width + 6}
            tension={0.5}
            lineCap="round"
            lineJoin="round"
            globalCompositeOperation="source-over"
          />
          <Line
            key={line.id}
            points={line.points}
            stroke={line.color}
            strokeWidth={line.width}
            tension={0.5}
            lineCap="round"
            lineJoin="round"
            globalCompositeOperation="source-over"
          />
        </>
      );
    }

    return (
      <Line
        key={line.id}
        points={line.points}
        stroke={isEraser ? "#FFFFFF" : line.color}
        strokeWidth={line.width}
        tension={0.5}
        lineCap="round"
        lineJoin="round"
        globalCompositeOperation={isEraser ? "destination-out" : "source-over"}
        shadowColor={isNeon ? line.color : undefined}
        shadowBlur={isNeon ? 20 : 0}
        shadowOpacity={isNeon ? 0.9 : 0}
      />
    );
  };

  return (
    <Stage
      ref={stageRef}
      width={width}
      height={height}
      onMouseDown={handlePointerDown}
      onMouseMove={handlePointerMove}
      onMouseUp={handlePointerUp}
      onTouchStart={handlePointerDown}
      onTouchMove={handlePointerMove}
      onTouchEnd={handlePointerUp}
      style={{ touchAction: "none" }}
    >
      {/* 背景画像 */}
      <Layer listening={false}>
        {bgImage && (
          <KonvaImage image={bgImage} width={width} height={height} />
        )}
      </Layer>

      {/* 落書きレイヤー */}
      <Layer>
        {elements.map((el) => {
          if (el.type === "line") return renderLine(el);
          if (el.type === "stamp") {
            return (
              <KonvaText
                key={el.id}
                x={el.x - el.size / 2}
                y={el.y - el.size / 2}
                text={el.emoji}
                fontSize={el.size}
                rotation={el.rotation}
              />
            );
          }
          if (el.type === "text") {
            return (
              <KonvaText
                key={el.id}
                x={el.x}
                y={el.y - el.fontSize / 2}
                text={el.text}
                fontSize={el.fontSize}
                fontStyle="bold"
                fontFamily="'Hiragino Maru Gothic ProN', 'Rounded Mplus 1c', sans-serif"
                fill={el.color}
                stroke={el.outline === "white" ? "#FFFFFF" : el.outline === "black" ? "#000000" : undefined}
                strokeWidth={el.outline !== "none" ? 4 : 0}
                rotation={el.rotation}
              />
            );
          }
          return null;
        })}
      </Layer>
    </Stage>
  );
});
