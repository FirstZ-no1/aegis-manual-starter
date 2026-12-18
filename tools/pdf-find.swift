// pdf-find <file.pdf> <prefix>  ->  prints "<marker> <page>" (1-based) for every "<prefix><digits>" marker
// found in the PDF's text, plus "PAGES <n>". Used by make-pdf.mjs to learn which page each heading landed on.
import PDFKit
let a = CommandLine.arguments
guard a.count == 3, let doc = PDFDocument(url: URL(fileURLWithPath: a[1])) else { print("usage: pdf-find file.pdf prefix"); exit(2) }
let prefix = a[2]
print("PAGES \(doc.pageCount)")
for i in 0..<doc.pageCount {
  guard let t = doc.page(at: i)?.string else { continue }
  var r = t.startIndex..<t.endIndex
  while let m = t.range(of: prefix, range: r) {
    var e = m.upperBound
    while e < t.endIndex, t[e].isNumber { e = t.index(after: e) }
    if e > m.upperBound { print("\(t[m.lowerBound..<e]) \(i + 1)") }
    r = e..<t.endIndex
  }
}
