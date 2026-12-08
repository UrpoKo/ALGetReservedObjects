// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';
import { posix } from 'path';

// this method is called when your extension is activated
// your extension is activated the very first time the command is executed
type AppInfo = { name: string; publisher: string };
type AlFile = { uri: vscode.Uri; name: string; app: AppInfo };

// Written at the start of the csv file
const utf8ByteOrderMark = String.fromCharCode(0xFEFF);

// How many .al files are read at the same time
const readConcurrency = 32;

// A line (in lower case) that declares an AL object
const objectLineStart = /^(table|page|codeunit|query|xmlport|report|enum|menusuite|profile|controladdin|interface|permissionset|pageextension|tableextension|reportextension|enumextension|permissionsetextension) |^dotnet\s*(\{|$)/;

export function activate(context: vscode.ExtensionContext) {
	
	// Use the console to output diagnostic information (console.log) and errors (console.error)
	// This line of code will only be executed once when your extension is activated
	console.log("UrpoKo's AL 'GetReservedObjects' is now active!");

	// The command has been defined in the package.json file
	// Now provide the implementation of the command with registerCommand
	// The commandId parameter must match the command field in package.json
	// Command #2 - Get reserved object numbers and names from .al files recursively
	const disposable = vscode.commands.registerCommand('getreservedobjects.getReservedObjects', async function () {
		let count = 0;
		let unrecognizedFiles:string = '';
		const tArray = [""]; const tArray2 = [0];	//Table
		const pArray = [""]; const pArray2 = [0];	//Page
		const cArray = [""]; const cArray2 = [0];	//Codeunit
		const mArray = [""];						//Menusuite
		const qArray = [""]; const qArray2 = [0];	//Query
		const eArray = [""];						//Enum
		const rArray = [""]; const rArray2 = [0];	//Report
		const xArray = [""]; const xArray2 = [0];	//XmlPort
		const aArray = [""];						//ControlAddin
		const oArray = [""];						//Profile
		const ifArray = [""];						//Interface
		const psArray = [""];						//PermissionSet
		const peArray = [""];						//PageExtension
		const teArray = [""];						//TableExtension
		const reArray = [""];						//ReportExtension
		const eeArray = [""];						//EnumExtension
		const pxArray = [""];						//PermissionSetExtension
		const dnArray = [""];						//dotnet
		var re = /[\0-\x09\x0B\x0C\x0E-\x1F\x7F-\x9F\xAD\u0378\u0379\u037F-\u0383\u038B\u038D\u03A2\u0528-\u0530\u0557\u0558\u0560\u0588\u058B-\u058E\u0590\u05C8-\u05CF\u05EB-\u05EF\u05F5-\u0605\u061C\u061D\u06DD\u070E\u070F\u074B\u074C\u07B2-\u07BF\u07FB-\u07FF\u082E\u082F\u083F\u085C\u085D\u085F-\u089F\u08A1\u08AD-\u08E3\u08FF\u0978\u0980\u0984\u098D\u098E\u0991\u0992\u09A9\u09B1\u09B3-\u09B5\u09BA\u09BB\u09C5\u09C6\u09C9\u09CA\u09CF-\u09D6\u09D8-\u09DB\u09DE\u09E4\u09E5\u09FC-\u0A00\u0A04\u0A0B-\u0A0E\u0A11\u0A12\u0A29\u0A31\u0A34\u0A37\u0A3A\u0A3B\u0A3D\u0A43-\u0A46\u0A49\u0A4A\u0A4E-\u0A50\u0A52-\u0A58\u0A5D\u0A5F-\u0A65\u0A76-\u0A80\u0A84\u0A8E\u0A92\u0AA9\u0AB1\u0AB4\u0ABA\u0ABB\u0AC6\u0ACA\u0ACE\u0ACF\u0AD1-\u0ADF\u0AE4\u0AE5\u0AF2-\u0B00\u0B04\u0B0D\u0B0E\u0B11\u0B12\u0B29\u0B31\u0B34\u0B3A\u0B3B\u0B45\u0B46\u0B49\u0B4A\u0B4E-\u0B55\u0B58-\u0B5B\u0B5E\u0B64\u0B65\u0B78-\u0B81\u0B84\u0B8B-\u0B8D\u0B91\u0B96-\u0B98\u0B9B\u0B9D\u0BA0-\u0BA2\u0BA5-\u0BA7\u0BAB-\u0BAD\u0BBA-\u0BBD\u0BC3-\u0BC5\u0BC9\u0BCE\u0BCF\u0BD1-\u0BD6\u0BD8-\u0BE5\u0BFB-\u0C00\u0C04\u0C0D\u0C11\u0C29\u0C34\u0C3A-\u0C3C\u0C45\u0C49\u0C4E-\u0C54\u0C57\u0C5A-\u0C5F\u0C64\u0C65\u0C70-\u0C77\u0C80\u0C81\u0C84\u0C8D\u0C91\u0CA9\u0CB4\u0CBA\u0CBB\u0CC5\u0CC9\u0CCE-\u0CD4\u0CD7-\u0CDD\u0CDF\u0CE4\u0CE5\u0CF0\u0CF3-\u0D01\u0D04\u0D0D\u0D11\u0D3B\u0D3C\u0D45\u0D49\u0D4F-\u0D56\u0D58-\u0D5F\u0D64\u0D65\u0D76-\u0D78\u0D80\u0D81\u0D84\u0D97-\u0D99\u0DB2\u0DBC\u0DBE\u0DBF\u0DC7-\u0DC9\u0DCB-\u0DCE\u0DD5\u0DD7\u0DE0-\u0DF1\u0DF5-\u0E00\u0E3B-\u0E3E\u0E5C-\u0E80\u0E83\u0E85\u0E86\u0E89\u0E8B\u0E8C\u0E8E-\u0E93\u0E98\u0EA0\u0EA4\u0EA6\u0EA8\u0EA9\u0EAC\u0EBA\u0EBE\u0EBF\u0EC5\u0EC7\u0ECE\u0ECF\u0EDA\u0EDB\u0EE0-\u0EFF\u0F48\u0F6D-\u0F70\u0F98\u0FBD\u0FCD\u0FDB-\u0FFF\u10C6\u10C8-\u10CC\u10CE\u10CF\u1249\u124E\u124F\u1257\u1259\u125E\u125F\u1289\u128E\u128F\u12B1\u12B6\u12B7\u12BF\u12C1\u12C6\u12C7\u12D7\u1311\u1316\u1317\u135B\u135C\u137D-\u137F\u139A-\u139F\u13F5-\u13FF\u169D-\u169F\u16F1-\u16FF\u170D\u1715-\u171F\u1737-\u173F\u1754-\u175F\u176D\u1771\u1774-\u177F\u17DE\u17DF\u17EA-\u17EF\u17FA-\u17FF\u180F\u181A-\u181F\u1878-\u187F\u18AB-\u18AF\u18F6-\u18FF\u191D-\u191F\u192C-\u192F\u193C-\u193F\u1941-\u1943\u196E\u196F\u1975-\u197F\u19AC-\u19AF\u19CA-\u19CF\u19DB-\u19DD\u1A1C\u1A1D\u1A5F\u1A7D\u1A7E\u1A8A-\u1A8F\u1A9A-\u1A9F\u1AAE-\u1AFF\u1B4C-\u1B4F\u1B7D-\u1B7F\u1BF4-\u1BFB\u1C38-\u1C3A\u1C4A-\u1C4C\u1C80-\u1CBF\u1CC8-\u1CCF\u1CF7-\u1CFF\u1DE7-\u1DFB\u1F16\u1F17\u1F1E\u1F1F\u1F46\u1F47\u1F4E\u1F4F\u1F58\u1F5A\u1F5C\u1F5E\u1F7E\u1F7F\u1FB5\u1FC5\u1FD4\u1FD5\u1FDC\u1FF0\u1FF1\u1FF5\u1FFF\u200B-\u200F\u202A-\u202E\u2060-\u206F\u2072\u2073\u208F\u209D-\u209F\u20BB-\u20CF\u20F1-\u20FF\u218A-\u218F\u23F4-\u23FF\u2427-\u243F\u244B-\u245F\u2700\u2B4D-\u2B4F\u2B5A-\u2BFF\u2C2F\u2C5F\u2CF4-\u2CF8\u2D26\u2D28-\u2D2C\u2D2E\u2D2F\u2D68-\u2D6E\u2D71-\u2D7E\u2D97-\u2D9F\u2DA7\u2DAF\u2DB7\u2DBF\u2DC7\u2DCF\u2DD7\u2DDF\u2E3C-\u2E7F\u2E9A\u2EF4-\u2EFF\u2FD6-\u2FEF\u2FFC-\u2FFF\u3040\u3097\u3098\u3100-\u3104\u312E-\u3130\u318F\u31BB-\u31BF\u31E4-\u31EF\u321F\u32FF\u4DB6-\u4DBF\u9FCD-\u9FFF\uA48D-\uA48F\uA4C7-\uA4CF\uA62C-\uA63F\uA698-\uA69E\uA6F8-\uA6FF\uA78F\uA794-\uA79F\uA7AB-\uA7F7\uA82C-\uA82F\uA83A-\uA83F\uA878-\uA87F\uA8C5-\uA8CD\uA8DA-\uA8DF\uA8FC-\uA8FF\uA954-\uA95E\uA97D-\uA97F\uA9CE\uA9DA-\uA9DD\uA9E0-\uA9FF\uAA37-\uAA3F\uAA4E\uAA4F\uAA5A\uAA5B\uAA7C-\uAA7F\uAAC3-\uAADA\uAAF7-\uAB00\uAB07\uAB08\uAB0F\uAB10\uAB17-\uAB1F\uAB27\uAB2F-\uABBF\uABEE\uABEF\uABFA-\uABFF\uD7A4-\uD7AF\uD7C7-\uD7CA\uD7FC-\uF8FF\uFA6E\uFA6F\uFADA-\uFAFF\uFB07-\uFB12\uFB18-\uFB1C\uFB37\uFB3D\uFB3F\uFB42\uFB45\uFBC2-\uFBD2\uFD40-\uFD4F\uFD90\uFD91\uFDC8-\uFDEF\uFDFE\uFDFF\uFE1A-\uFE1F\uFE27-\uFE2F\uFE53\uFE67\uFE6C-\uFE6F\uFE75\uFEFD-\uFF00\uFFBF-\uFFC1\uFFC8\uFFC9\uFFD0\uFFD1\uFFD8\uFFD9\uFFDD-\uFFDF\uFFE7\uFFEF-\uFFFB\uFFFE\uFFFF]/g;
		let outlines = '';
		// Column separator from the setting getreservedobjects.csvSeparator
		const csvSeparators: Record<string, string> = { semicolon: ';', comma: ',', tab: '\t' };
		const csvSeparator = csvSeparators[vscode.workspace.getConfiguration('getreservedobjects').get<string>('csvSeparator', 'semicolon')] ?? ';';

		// A csv field is quoted only when it holds a separator (any of them, so changing the setting is safe), quote or line break,
		// and a value that a spreadsheet would run as a formula gets a leading '
		function csvRow(fields: (string | number)[]) {
			return fields.map(field => {
				let value = String(field ?? '');
				if (/^[=+\-@\t\r]/.test(value)) {
					value = "'" + value;
				}
				if (/[;,\t"\r\n]/.test(value)) {
					value = '"' + value.replace(/"/g, '""') + '"';
				}
				return value;
			}).join(csvSeparator) + '\n';
		}
		let csvlines = csvRow(['appPublisher', 'appName', 'FileName', 'ObjectType', 'ObjectID', 'ObjectName', 'Action', 'Extends']);
		let appName = '';
		let headerAppName = '';
		const decoder = new TextDecoder('utf-8');

		// "My Table" -> My Table for the csv; a "" inside an AL name stands for one "
		// Also works for names with a namespace: Microsoft.Sales."Sales Header" -> Microsoft.Sales.Sales Header
		function stripAlQuotes(value: string) {
			return value.trim().replace(/"((?:[^"]|"")*)"/g, (_, inner: string) => inner.replace(/""/g, '"'));
		}

		// Splits what follows the object type: [number] name [extends X | implements A, B]
		function parseDeclaration(rest: string, withNumber: boolean) {
			let objNo = '';
			// The name may be on the next line, so the number can end the line
			const numbered = rest.match(/^(\d+)(?:\s+(.*))?$/);
			if (withNumber && numbered) {
				objNo = numbered[1];
				rest = numbered[2] ?? '';
			}
			// Name: "quoted name" or a single word
			// (a line like: page 50058 extends X has no name at all)
			const nameMatch = /^(extends|implements)\s/i.test(rest) ? ['', '', rest]
				: rest.match(/^"((?:[^"]|"")*)"\s*(.*)$/) ?? rest.match(/^([^\s{]+)\s*(.*)$/);
			const objectName = nameMatch ? nameMatch[1].replace(/""/g, '"') : rest.trim();
			// Drop an opening { or a // comment at the end of the line
			const tail = (nameMatch ? nameMatch[2] : '').replace(/\s*\/\/.*$/, '').replace(/\s*\{.*$/, '').trim();
			let action = '';
			let target = '';
			const related = tail.match(/^(extends|implements)\s+(.*)$/i);
			if (related) {
				action = related[1].toLowerCase();
				target = related[2].split(',').map(stripAlQuotes).join(', ');
			}
			const rawTargets = related ? related[2].split(',').map(t => t.trim()) : [];
			return { objNo, objectName, action, target, rawTargets };
		}

		// Puts an AL name in one pair of double quotes; a " inside the name is written as "" like in AL
		function quoteAlName(name: string) {
			return '"' + name.replace(/"/g, '""') + '"';
		}

		// An extended object or interface in quotes. With a namespace only the last part is quoted:
		// Microsoft.Sales.Customer -> Microsoft.Sales."Customer"
		function formatTarget(target: string) {
			if (target.includes('"')) {
				return target; // Already quoted in the .al file
			}
			const lastDot = target.lastIndexOf('.');
			return target.substring(0, lastDot + 1) + quoteAlName(target.substring(lastDot + 1));
		}

		// One declaration line in the same form for the text files, whatever its spacing and quotes in the .al file:
		// query 60204 Ostolaskurivit {  ->  query 60204 "Ostolaskurivit"
		function formatDeclaration(line: string) {
			line = line.replace(/[\r\n]/g, '').trim();
			const firstSpace = line.indexOf(' ');
			if (firstSpace < 0) {
				return line;
			}
			const objType = line.substring(0, firstSpace).toLowerCase();
			const withNumber = objType !== 'profile' && objType !== 'controladdin';
			const { objNo, objectName, action, rawTargets } = parseDeclaration(line.substring(firstSpace + 1).trim(), withNumber);
			const parts = [objType];
			if (objNo) {
				parts.push(objNo);
			}
			if (objectName) {
				parts.push(quoteAlName(objectName));
			}
			if (action) {
				parts.push(action, rawTargets.map(formatTarget).join(', '));
			}
			return parts.join(' ');
		}

		// The same object found many times becomes one line with (xN) at the end.
		// Lines count as the same when only case, spacing, an opening { or a // comment differ.
		function countDuplicates(lines: string[]) {
			const groups = new Map<string, { line: string; count: number }>();
			for (const raw of lines) {
				const line = raw.replace(/\s*\/\/.*$/, '').replace(/\s*\{.*$/, '').replace(/\s+/g, ' ').trim();
				const key = line.toLowerCase();
				const group = groups.get(key);
				if (group) {
					group.count++;
				} else {
					groups.set(key, { line, count: 1 });
				}
			}
			return [...groups.values()].map(g => g.count > 1 ? g.line + ' (x' + g.count + ')' : g.line);
		}

		function fParseOutLine(parString: string){
			parString = parString.replace(/[\r\n]/gm, '');
			const firstSpace = parString.indexOf(' ');
			const objType = parString.substring(0, firstSpace).toLowerCase();
			// No object number (e.g. table "Name") leaves ObjectID empty
			const { objNo, objectName, action, target } = parseDeclaration(parString.substring(firstSpace + 1).trim(), true);
			// Only a real object number goes to the license summary
			const objId = Number(objNo);
			if (Number.isInteger(objId) && objId > 0) {
				if (objType === 'codeunit')	{cArray2.push(objId);}
				if (objType === 'page')		{pArray2.push(objId);}
				if (objType === 'query')	{qArray2.push(objId);}
				if (objType === 'report')	{rArray2.push(objId);}
				if (objType === 'table')	{tArray2.push(objId);}
				if (objType === 'xmlport')	{xArray2.push(objId);}
			}
			return [objType, objNo, objectName, action, target];
		}

		function fParseOutLine2(parString: string){ //profile, controladdin: no object number
			parString = parString.replace(/[\r\n]/gm, '');
			const firstSpace = parString.indexOf(' ');
			const objType = parString.substring(0, firstSpace).toLowerCase();
			const { objectName, action, target } = parseDeclaration(parString.substring(firstSpace + 1).trim(), false);
			return [objType, 0, objectName, action, target];
		}

		function getRanges(parArray: number[]){
			let tmpArray3 = [""];
			let prevVal = 0;
			let startRange = 0;
			for (var val of parArray) {
				if (val !== 0 && val !== prevVal) {
					if (val === prevVal + 1) {
						if (startRange === 0) {
							startRange = prevVal;
						}
					} else {
						if (startRange !== 0) {
							tmpArray3.push(startRange + '-' + prevVal);
							startRange = 0;
						} else {
							if (prevVal !== 0) {
								tmpArray3.push(String(prevVal));
							}
						}
					}
					prevVal = val;
				}
			}
			if (startRange !== 0) {
				tmpArray3.push(startRange + '-' + prevVal);
				startRange = 0;
			} else {
				if (prevVal !== 0) {
					tmpArray3.push(String(prevVal));
				}
			}
			if (tmpArray3.length > 0) {
				return tmpArray3.toString().replace(/^,+|,+$/g, '');
			}
			return '';
		}

		// The app a folder belongs to: its own app.json, or else the parent folder's app
		async function getAppInfo(folder: vscode.Uri, parentApp: AppInfo): Promise<AppInfo> {
			const appFileUri = folder.with({ path: posix.join(folder.path, 'app.json') });
			let appFileContents: string;
			try {
				appFileContents = decoder.decode(await vscode.workspace.fs.readFile(appFileUri));
			} catch {
				return parentApp; // No app.json in this folder
			}
			try {
				const appFileparsed = JSON.parse(appFileContents.replace(re, ''));
				return { name: String(appFileparsed.name ?? ''), publisher: String(appFileparsed.publisher ?? '') };
			} catch (err) {
				// Keep going: list this folder under its own name instead of stopping the whole run
				vscode.window.showWarningMessage("Could not read '" + appFileUri.fsPath + "': " + err);
				return { name: posix.basename(folder.path) + ' (invalid app.json)', publisher: '' };
			}
		}

		// Finds every .al file under a folder, in folder order. Sub folders are listed in parallel.
		async function collectFiles(folder: vscode.Uri, parentApp: AppInfo): Promise<AlFile[]> {
			const entries = await vscode.workspace.fs.readDirectory(folder);
			const hasAppJson = entries.some(([name, type]) => name === 'app.json' && type === vscode.FileType.File);
			const app = hasAppJson ? await getAppInfo(folder, parentApp) : parentApp;
			const parts = await Promise.all(entries.map(async ([name, type]): Promise<AlFile[]> => {
				if (name.startsWith('.') || name === 'node_modules') {
					return [];
				}
				const uri = folder.with({ path: posix.join(folder.path, name) });
				if (type === vscode.FileType.Directory) {
					return collectFiles(uri, app);
				}
				if (type === vscode.FileType.File && name.endsWith('.al')) {
					return [{ uri, name, app }];
				}
				return [];
			}));
			return parts.flat();
		}

		// Reads one .al file and returns only the lines that declare an object, outside /* */ comments
		async function readObjectLines(uri: vscode.Uri): Promise<string[]> {
			const found: string[] = [];
			let inBlockComment = false;
			for (let line of decoder.decode(await vscode.workspace.fs.readFile(uri)).split('\n')) {
				line = line.replace(re, '').replace(/\r$/, '');
				const t = line.toLowerCase();
				if (inBlockComment) {
					if (t.includes('*/')) {inBlockComment = false;}
					continue;
				}
				if (t.trimStart().startsWith('/*')) {
					inBlockComment = !t.includes('*/', t.indexOf('/*') + 2);
					continue;
				}
				if (objectLineStart.test(t)) {
					found.push(line);
				}
			}
			return found;
		}

		// Reads many files at the same time; one at a time is slow, mostly because of per-file overhead
		async function readAllFiles(files: AlFile[], onProgress: (done: number) => void): Promise<(string[] | undefined)[]> {
			const results: (string[] | undefined)[] = new Array(files.length);
			let next = 0;
			let done = 0;
			const worker = async () => {
				while (next < files.length) {
					const index = next++;
					try {
						results[index] = await readObjectLines(files[index].uri);
					} catch (err) {
						console.error('Error occurred: %s', err);
					}
					onProgress(++done);
				}
			};
			await Promise.all(Array.from({ length: Math.min(readConcurrency, files.length) }, worker));
			return results;
		}

		// Writes an object line to the by-extension list, with a heading whenever the extension changes
		function addOutline(line: string) {
			if (appName !== headerAppName) {
				if (outlines) {
					outlines += '\r\n';
				}
				outlines += (appName ? "Extension '" + appName + "'" : 'Files outside any extension (no app.json)') + '\r\n';
				headerAppName = appName;
			}
			outlines += line + '\r\n';
		}
		
		// Goes through the files in folder order, so the result files are always in the same order
		function processFiles(files: AlFile[], objectLines: (string[] | undefined)[]) {
			files.forEach(({ uri: fileUri, name, app }, index) => {
				appName = app.name;
				let typeFound = false;
				let currPath = fileUri.path.substring(projectRootPos);
				const csvStart = [app.publisher, app.name, currPath];
				for (const i of objectLines[index] ?? []) {
					let t = i.toLowerCase();
					const line = formatDeclaration(i); // the form written to the text files
					let objectType1Found = false;
					let objectType2Found = false;
					let skipline = false;
					switch (true) {
						case t.startsWith('table '):
							objectType1Found = true;
							tArray.push(line);
							break;
						case (t.startsWith('page ')) :
							pArray.push(line);
							objectType1Found = true;
							break;
						case (t.startsWith('codeunit ')) :
							cArray.push(line);
							objectType1Found = true;
							break;
						case (t.startsWith('query ')) :
							qArray.push(line);
							objectType1Found = true;
							break;
						case (t.startsWith('xmlport ')) :
							xArray.push(line);
							objectType1Found = true;
							break;
						case (t.startsWith('report ')) :
							rArray.push(line);
							objectType1Found = true;
							break;
						case (t.startsWith('enum ')) :
							eArray.push(line);
							objectType1Found = true;
							break;
						case (t.startsWith('menusuite ')) :
							mArray.push(line);
							objectType1Found = true;
							break;
						case (t.startsWith('profile ')) :
							oArray.push(line);
							objectType2Found = true;
							break;
						case (t.startsWith('controladdin ')) :
							aArray.push(line);
							objectType2Found = true;
							break;
						case ((/^dotnet\s*(\{|$)/.test(t))) :
							dnArray.push(line);
							csvlines += csvRow([...csvStart, 'dotnet', 0, name, '', '']);
							skipline = true;
							break;
						case (t.startsWith('interface ')) :
							ifArray.push(line);
							objectType1Found = true;
							break;
						case (t.startsWith('permissionset ')) :
							psArray.push(line);
							objectType1Found = true;
							break;
						case (t.startsWith('pageextension ')) :
							peArray.push(line);
							objectType1Found = true;
							break;
						case (t.startsWith('tableextension ')) :
							teArray.push(line);
							objectType1Found = true;
							break;
						case (t.startsWith('reportextension ')) :
							reArray.push(line);
							objectType1Found = true;
							break;
						case (t.startsWith('enumextension ')) :
							eeArray.push(line);
							objectType1Found = true;
							break;
						case (t.startsWith('permissionsetextension ')) :
							pxArray.push(line);
							objectType1Found = true;
							break;
					}
					if (objectType1Found || objectType2Found || skipline) {
						typeFound = true;
						if (!skipline) {addOutline(line);}
						if (objectType1Found) {csvlines += csvRow([...csvStart, ...fParseOutLine(i)]);}
						if (objectType2Found) {csvlines += csvRow([...csvStart, ...fParseOutLine2(i)]);}
						objectType1Found = false;
						objectType2Found = false;
						skipline = false;
					}
				}
				count += 1;
				if (!typeFound)	{unrecognizedFiles = unrecognizedFiles + '\r\n' + fileUri.fsPath;}
			});
		}

		if (!vscode.workspace.workspaceFolders) {
			return vscode.window.showInformationMessage('No folder or workspace opened');
		}

		const folderUri = vscode.workspace.workspaceFolders[0].uri;
		const projectRootPos = folderUri.path.length;
		const fileUri1 = folderUri.with({ path: posix.join(folderUri.path, 'ReservedObjectsByExtension.txt') });
		const fileUri2 = folderUri.with({ path: posix.join(folderUri.path, 'ReservedObjectsByObjectType.txt') });
		const fileUri3 = folderUri.with({ path: posix.join(folderUri.path, 'ReservedObjects.csv') });
		for (const oldFile of [fileUri1, fileUri2, fileUri3]) {
			try {
				await vscode.workspace.fs.delete(oldFile);
			} catch {
				// File did not exist from an earlier run
			}
		}
		await vscode.window.withProgress({
			location: vscode.ProgressLocation.Notification,
			title: 'AL GetReservedObjects',
		}, async progress => {
			progress.report({ message: 'Finding .al files...' });
			const files = await collectFiles(folderUri, { name: '', publisher: '' });
			let reported = 0;
			const objectLines = await readAllFiles(files, done => {
				// Update the notification about once per percent
				if (done === files.length || done - reported >= Math.max(1, files.length / 100)) {
					progress.report({ message: 'Reading .al files: ' + done + ' / ' + files.length, increment: (done - reported) * 100 / files.length });
					reported = done;
				}
			});
			processFiles(files, objectLines);
		});

		if (count > 0) {
			var count2 = (tArray.length-1)+(pArray.length-1)+(cArray.length-1)+(qArray.length-1)+(xArray.length-1)+(rArray.length-1)+
				(eArray.length-1)+(mArray.length-1)+(oArray.length-1)+(aArray.length-1)+(dnArray.length-1)+(ifArray.length-1)+
				(psArray.length-1)+(peArray.length-1)+(teArray.length-1)+(reArray.length-1)+(eeArray.length-1)+(pxArray.length-1);
			tArray2.sort((n1,n2) => n1 - n2); pArray2.sort((n1,n2) => n1 - n2); cArray2.sort((n1,n2) => n1 - n2);
			qArray2.sort((n1,n2) => n1 - n2); rArray2.sort((n1,n2) => n1 - n2); xArray2.sort((n1,n2) => n1 - n2);
			// Each file on its own line below the heading
			if (unrecognizedFiles === '') {unrecognizedFiles = ' --- None ---';}
			var objectSummary = 
				'---------------------------' + '\r\n'+
				'Object type     : Count' + '\r\n'+
				'---------------------------' + '\r\n'+
				'Tables          : ' + (tArray.length-1) + '\r\n'+
				'Pages           : ' + (pArray.length-1) + '\r\n'+
				'Codeunits       : ' + (cArray.length-1) + '\r\n'+
				'Queries         : ' + (qArray.length-1) + '\r\n'+
				'XMLPorts        : ' + (xArray.length-1) + '\r\n'+
				'Reports         : ' + (rArray.length-1) + '\r\n'+
				'Enums           : ' + (eArray.length-1) + '\r\n'+
				'Menusuites      : ' + (mArray.length-1) + '\r\n'+
				'Profiles        : ' + (oArray.length-1) + '\r\n'+
				'ControlAddins   : ' + (aArray.length-1) + '\r\n'+
				'DotNetobjects   : ' + (dnArray.length-1) + '\r\n'+
				'Interfaces      : ' + (ifArray.length-1) + '\r\n'+
				'PermissionSets  : ' + (psArray.length-1) + '\r\n'+
				'PageExtensions  : ' + (peArray.length-1) + '\r\n'+
				'TableExtensions : ' + (teArray.length-1) + '\r\n'+
				'ReportExtensions: ' + (reArray.length-1) + '\r\n'+
				'EnumExtensions  : ' + (eeArray.length-1) + '\r\n'+
				'PermissionSetExt: ' + (pxArray.length-1) + '\r\n'+
				'---------------------------' + '\r\n'+
				'.al Files       : ' + count  + '\r\n'+
				'Reserved Objects: ' + count2 + '\r\n'+
				'Unrecognized Files:' + unrecognizedFiles + '\r\n'+
				'---------------------------' + '\r\n'+
				'License summary\r\n'+
				'---------------------------' + '\r\n'+
				'Codeunits : ' + getRanges(cArray2) + '\r\n'+
				'Pages     : ' + getRanges(pArray2) + '\r\n'+
				'Queries   : ' + getRanges(qArray2) + '\r\n'+
				'Reports   : ' + getRanges(rArray2) + '\r\n'+
				'Tables    : ' + getRanges(tArray2) + '\r\n'+
				'XMLPorts  : ' + getRanges(xArray2) + '\r\n';
			outlines += objectSummary;
			const encoder = new TextEncoder();
			await vscode.workspace.fs.writeFile(fileUri1, encoder.encode(outlines));

			var tmpArray1 = tArray.concat(pArray,cArray,qArray,xArray,rArray,eArray,mArray,oArray,aArray,ifArray).filter(Boolean).sort(Intl.Collator().compare);
			var tmpArray2 = psArray.concat(peArray,teArray,reArray,eeArray,pxArray).filter(Boolean).sort(Intl.Collator().compare);
			var writeData2 =  countDuplicates(tmpArray1).concat(countDuplicates(tmpArray2));
			await vscode.workspace.fs.writeFile(fileUri2, encoder.encode(writeData2.map(value => value + '\r\n').join('') + objectSummary));
			// The byte order mark makes Excel read the file as UTF-8, so letters like ä and ö show correctly
			await vscode.workspace.fs.writeFile(fileUri3, encoder.encode(utf8ByteOrderMark + csvlines));

			let usermsg = "Folder '" + folderUri.fsPath + "' contains " + count + " .al files with " + count2 + " reserved Object Numbers";
			vscode.window.showInformationMessage(usermsg);
			console.log("Folder '%s' contains %d .al files with %d reserved Object Numbers.",folderUri.fsPath,count,count2);
		} else {
			let errormsg = "No .al files containing object reservations found from folder '" + folderUri.fsPath + "' !";
			vscode.window.showErrorMessage(errormsg);
		}
	}
);

	context.subscriptions.push(disposable);
}
// this method is called when your extension is deactivated
export function deactivate() {}
