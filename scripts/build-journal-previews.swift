// Generate tiny, non-generative image previews for progressive gallery loading.
// Usage: swift scripts/build-journal-previews.swift jobs.json data/journal-image-previews.json
import Foundation
import ImageIO
import AppKit
struct Job: Decodable { let url:String;let path:String }
struct Preview: Encodable { let width:Int;let height:Int;let preview:String }
let jobs=try JSONDecoder().decode([Job].self,from:Data(contentsOf:URL(fileURLWithPath:CommandLine.arguments[1])))
var output=[String:Preview]()
for job in jobs {
 autoreleasepool {
  guard let source=CGImageSourceCreateWithURL(URL(fileURLWithPath:job.path) as CFURL,nil),let props=CGImageSourceCopyPropertiesAtIndex(source,0,nil) as? [String:Any],let width=props[kCGImagePropertyPixelWidth as String] as? Int,let height=props[kCGImagePropertyPixelHeight as String] as? Int,
  let image=CGImageSourceCreateThumbnailAtIndex(source,0,[kCGImageSourceCreateThumbnailFromImageAlways:true,kCGImageSourceThumbnailMaxPixelSize:16,kCGImageSourceCreateThumbnailWithTransform:true] as CFDictionary) else{return}
  guard let context=CGContext(data:nil,width:image.width,height:image.height,bitsPerComponent:8,bytesPerRow:image.width*4,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue) else{return}
  context.draw(image,in:CGRect(x:0,y:0,width:image.width,height:image.height))
  let bitmap=NSBitmapImageRep(cgImage:context.makeImage()!)
  guard let data=bitmap.representation(using:.png,properties:[:]) else{return}
  let orientation=props[kCGImagePropertyOrientation as String] as? Int ?? 1
  let rotated=[5,6,7,8].contains(orientation)
  output[job.url]=Preview(width:rotated ? height:width,height:rotated ? width:height,preview:"data:image/png;base64,"+data.base64EncodedString())
 }
}
let encoded=try JSONEncoder().encode(output)
try encoded.write(to:URL(fileURLWithPath:CommandLine.arguments[2]))
print("Created \(output.count) pixel previews (\(encoded.count) bytes)")
