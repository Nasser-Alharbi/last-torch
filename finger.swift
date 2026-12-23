// Taps the virtual iPhone's glass with the Mac's mouse: finger <x 0..1> <y 0..1>
import CoreGraphics
import Foundation
let windows = CGWindowListCopyWindowInfo([.optionOnScreenOnly], kCGNullWindowID) as! [[String: Any]]
let phones = windows.filter { $0["kCGWindowOwnerName"] as? String == "Simulator" }.map { CGRect(dictionaryRepresentation: $0["kCGWindowBounds"] as! CFDictionary)! }
guard let w = phones.max(by: { $0.height < $1.height }), w.height > 200 else { print("no phone window", phones); exit(1) }
let at = CGPoint(x: w.minX + w.width * Double(CommandLine.arguments[1])!, y: w.minY + w.height * Double(CommandLine.arguments[2])!)
for type in [CGEventType.mouseMoved, .leftMouseDown, .leftMouseUp] { CGEvent(mouseEventSource: nil, mouseType: type, mouseCursorPosition: at, mouseButton: .left)!.post(tap: .cghidEventTap); usleep(150_000) }
print(w, at)
