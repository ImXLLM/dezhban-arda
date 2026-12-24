// electron-builder afterPack hook: embed the game icon + version strings into
// the Windows app exe WITHOUT wine. electron-builder's native rcedit path needs
// wine on Linux; resedit is a pure-JS PE resource editor, so we patch ourselves.
// Runs only for the win32 target, right before the NSIS installer is produced.
const fs = require('fs');
const path = require('path');
const pkg = require('./package.json');

const LANG = { lang: 0x409, codepage: 1200 }; // en-US, UTF-16 (Persian strings need codepage 1200)

exports.default = async function afterPack(context) {
  if (context.electronPlatformName !== 'win32') return;

  const { NtExecutable, NtExecutableResource, Data, Resource } = require('resedit');

  const exePath = path.join(context.appOutDir, context.packager.appInfo.productFilename + '.exe');
  const icoPath = path.join(__dirname, 'build', 'icon.ico');
  if (!fs.existsSync(exePath)) throw new Error('patch-icon: exe not found: ' + exePath);
  if (!fs.existsSync(icoPath)) throw new Error('patch-icon: icon not found: ' + icoPath);

  const exe = NtExecutable.from(fs.readFileSync(exePath));
  const res = NtExecutableResource.from(exe);

  // icons: parse the .ico container and replace/append the icon group
  const iconFile = Data.IconFile.from(fs.readFileSync(icoPath));
  const icons = iconFile.icons.map(item => item.data); // resedit v2: IconFileItem[] -> IconItem|RawIconItem
  // drop Electron's own RT_VERSION blocks so Explorer shows OUR version info
  const RT_VERSION = 16;
  const entries = res.entries.filter(e => e.type !== RT_VERSION);
  Resource.IconGroupEntry.replaceIconsForResource(entries, 1, LANG.lang, icons);

  // version strings for Explorer "Properties > Details"
  const vi = Resource.VersionInfo.createEmpty();
  vi.setStringValues(LANG, {
    CompanyName: 'ImXLLM',
    ProductName: pkg.productName,
    FileDescription: pkg.description,
    FileVersion: pkg.version,
    ProductVersion: pkg.version,
    OriginalFilename: context.packager.appInfo.productFilename + '.exe',
    InternalName: pkg.productName,
  });
  vi.outputToResourceEntries(entries);
  res.entries = entries;

  res.outputResource(exe);
  fs.writeFileSync(exePath, Buffer.from(exe.generate())); // generate() returns ArrayBuffer
  console.log('  • patch-icon: icon + version embedded into ' + path.basename(exePath));
};
