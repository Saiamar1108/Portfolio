// Writes a soft foreground mask (8-bit grayscale PNG, same size as the
// input) for the person in a photo, using Apple's on-device Vision
// framework (the same subject lifting as Photos on macOS 14+).
//
// Only a mask is produced; the photo's pixels are never generated or
// altered. scripts/make-portraits.py applies it.
//
//   swift scripts/portrait-mask.swift <input image> <output mask.png>

import AppKit
import CoreImage
import Foundation
import Vision

let args = CommandLine.arguments
guard args.count == 3 else {
    FileHandle.standardError.write("usage: portrait-mask.swift <input> <mask.png>\n".data(using: .utf8)!)
    exit(2)
}
let input = URL(fileURLWithPath: args[1])
let output = URL(fileURLWithPath: args[2])

guard let source = CIImage(contentsOf: input, options: [.applyOrientationProperty: true]) else {
    FileHandle.standardError.write("cannot read \(input.path)\n".data(using: .utf8)!)
    exit(1)
}

let handler = VNImageRequestHandler(ciImage: source, options: [:])
var mask: CIImage?

// 1. Subject lifting: keeps hair and accessories with a soft edge.
let lift = VNGenerateForegroundInstanceMaskRequest()
do {
    try handler.perform([lift])
    if let result = lift.results?.first, !result.allInstances.isEmpty {
        let buffer = try result.generateScaledMaskForImage(forInstances: result.allInstances, from: handler)
        mask = CIImage(cvPixelBuffer: buffer)
    }
} catch {
    FileHandle.standardError.write("subject lifting failed: \(error)\n".data(using: .utf8)!)
}

// 2. Fallback: person segmentation at the highest quality.
if mask == nil {
    let person = VNGeneratePersonSegmentationRequest()
    person.qualityLevel = .accurate
    person.outputPixelFormat = kCVPixelFormatType_OneComponent8
    try handler.perform([person])
    guard let buffer = person.results?.first?.pixelBuffer else {
        FileHandle.standardError.write("no person found\n".data(using: .utf8)!)
        exit(1)
    }
    var m = CIImage(cvPixelBuffer: buffer)
    let sx = source.extent.width / m.extent.width
    let sy = source.extent.height / m.extent.height
    m = m.transformed(by: CGAffineTransform(scaleX: sx, y: sy))
    mask = m
}

let context = CIContext(options: [.workingColorSpace: NSNull()])
let gray = CGColorSpaceCreateDeviceGray()
guard let cg = context.createCGImage(mask!, from: source.extent, format: .L8, colorSpace: gray) else {
    FileHandle.standardError.write("cannot render mask\n".data(using: .utf8)!)
    exit(1)
}
let rep = NSBitmapImageRep(cgImage: cg)
guard let png = rep.representation(using: .png, properties: [:]) else { exit(1) }
try png.write(to: output)
print("mask \(cg.width)x\(cg.height) -> \(output.path)")
