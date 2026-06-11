var G = (s, i) => () => (i || s((i = { exports: {} }).exports, i), i.exports);
var C = G((exports, module) => {
	const p = function () {
		const i = document.createElement('link').relList;
		if (i && i.supports && i.supports('modulepreload')) return;
		for (const a of document.querySelectorAll('link[rel="modulepreload"]'))
			u(a);
		new MutationObserver((a) => {
			for (const d of a)
				if (d.type === 'childList')
					for (const c of d.addedNodes)
						c.tagName === 'LINK' &&
							c.rel === 'modulepreload' &&
							u(c);
		}).observe(document, { childList: !0, subtree: !0 });
		function h(a) {
			const d = {};
			return (
				a.integrity && (d.integrity = a.integrity),
				a.referrerpolicy && (d.referrerPolicy = a.referrerpolicy),
				a.crossorigin === 'use-credentials'
					? (d.credentials = 'include')
					: a.crossorigin === 'anonymous'
					  ? (d.credentials = 'omit')
					  : (d.credentials = 'same-origin'),
				d
			);
		}
		function u(a) {
			if (a.ep) return;
			a.ep = !0;
			const d = h(a);
			fetch(a.href, d);
		}
	};
	p();
	const IFRAME_COMMS_MESSAGE_TYPE = '__embedded_comms__',
		DASHBOARD_UI_FILTER_CONFIG_URL_PARAM_KEY = {
			visible: 'show_filters',
			expanded: 'expand_filters',
		};
	(function () {
		var s =
			typeof reactHotLoaderGlobal != 'undefined'
				? reactHotLoaderGlobal.enterModule
				: void 0;
		s && s(module);
	})();
	typeof reactHotLoaderGlobal != 'undefined' &&
		reactHotLoaderGlobal.default.signature;
	class Switchboard {
		constructor({ port: s, name: i = 'switchboard', debug: h = !1 }) {
			(this.port = void 0),
				(this.name = void 0),
				(this.methods = {}),
				(this.incrementor = 1),
				(this.debugMode = void 0),
				(this.port = s),
				(this.name = i),
				(this.debugMode = h),
				s.addEventListener('message', async (u) => {
					this.log('message received', u);
					const a = u.data;
					if (isGet(a))
						this.port.postMessage(await this.getMethodResult(a));
					else if (isEmit(a)) {
						const { method: d, args: c } = a,
							w = this.methods[d];
						w && w(c);
					}
				});
		}
		async getMethodResult({ messageId: s, method: i, args: h }) {
			const u = this.methods[i];
			if (u == null)
				return {
					switchboardAction: Actions.ERROR,
					messageId: s,
					error: `[${this.name}] Method "${i}" is not defined`,
				};
			try {
				const a = await u(h);
				return {
					switchboardAction: Actions.REPLY,
					messageId: s,
					result: a,
				};
			} catch (a) {
				return (
					this.logError(a),
					{
						switchboardAction: Actions.ERROR,
						messageId: s,
						error: `[${this.name}] Method "${i}" threw an error`,
					}
				);
			}
		}
		defineMethod(s, i) {
			this.methods[s] = i;
		}
		get(s, i = void 0) {
			return new Promise((h, u) => {
				const a = this.getNewMessageId(),
					d = (w) => {
						const E = w.data;
						if (E.messageId === a)
							if (
								(this.port.removeEventListener('message', d),
								isReply(E))
							)
								h(E.result);
							else {
								const T = isError(E)
									? E.error
									: 'Unexpected response message';
								u(new Error(T));
							}
					};
				this.port.addEventListener('message', d), this.port.start();
				const c = {
					switchboardAction: Actions.GET,
					method: s,
					messageId: a,
					args: i,
				};
				this.port.postMessage(c);
			});
		}
		emit(s, i = void 0) {
			const h = { switchboardAction: Actions.EMIT, method: s, args: i };
			this.port.postMessage(h);
		}
		start() {
			this.port.start();
		}
		log(...s) {
			this.debugMode && console.debug(`[${this.name}]`, ...s);
		}
		logError(...s) {
			console.error(`[${this.name}]`, ...s);
		}
		getNewMessageId() {
			return `m_${this.name}_${this.incrementor++}`;
		}
		__reactstandin__regenerateByEval(key, code) {
			this[key] = eval(code);
		}
	}
	var Actions;
	(function (s) {
		(s.GET = 'get'),
			(s.REPLY = 'reply'),
			(s.EMIT = 'emit'),
			(s.ERROR = 'error');
	})(Actions || (Actions = {}));
	function isGet(s) {
		return s.switchboardAction === Actions.GET;
	}
	function isReply(s) {
		return s.switchboardAction === Actions.REPLY;
	}
	function isEmit(s) {
		return s.switchboardAction === Actions.EMIT;
	}
	function isError(s) {
		return s.switchboardAction === Actions.ERROR;
	}
	(function () {
		var s =
			typeof reactHotLoaderGlobal != 'undefined'
				? reactHotLoaderGlobal.default
				: void 0;
		!s ||
			(s.register(
				Switchboard,
				'Switchboard',
				'/Users/ville/src/superset-release/superset-frontend/packages/superset-ui-switchboard/src/switchboard.ts',
			),
			s.register(
				isGet,
				'isGet',
				'/Users/ville/src/superset-release/superset-frontend/packages/superset-ui-switchboard/src/switchboard.ts',
			),
			s.register(
				isReply,
				'isReply',
				'/Users/ville/src/superset-release/superset-frontend/packages/superset-ui-switchboard/src/switchboard.ts',
			),
			s.register(
				isEmit,
				'isEmit',
				'/Users/ville/src/superset-release/superset-frontend/packages/superset-ui-switchboard/src/switchboard.ts',
			),
			s.register(
				isError,
				'isError',
				'/Users/ville/src/superset-release/superset-frontend/packages/superset-ui-switchboard/src/switchboard.ts',
			));
	})();
	(function () {
		var s =
			typeof reactHotLoaderGlobal != 'undefined'
				? reactHotLoaderGlobal.leaveModule
				: void 0;
		s && s(module);
	})();
	function e(s) {
		this.message = s;
	}
	(e.prototype = new Error()), (e.prototype.name = 'InvalidCharacterError');
	var r =
		(typeof window != 'undefined' &&
			window.atob &&
			window.atob.bind(window)) ||
		function (s) {
			var i = String(s).replace(/=+$/, '');
			if (i.length % 4 == 1)
				throw new e(
					"'atob' failed: The string to be decoded is not correctly encoded.",
				);
			for (
				var h, u, a = 0, d = 0, c = '';
				(u = i.charAt(d++));
				~u && ((h = a % 4 ? 64 * h + u : u), a++ % 4)
					? (c += String.fromCharCode(255 & (h >> ((-2 * a) & 6))))
					: 0
			)
				u =
					'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/='.indexOf(
						u,
					);
			return c;
		};
	function t(s) {
		var i = s.replace(/-/g, '+').replace(/_/g, '/');
		switch (i.length % 4) {
			case 0:
				break;
			case 2:
				i += '==';
				break;
			case 3:
				i += '=';
				break;
			default:
				throw 'Illegal base64url string!';
		}
		try {
			return (function (h) {
				return decodeURIComponent(
					r(h).replace(/(.)/g, function (u, a) {
						var d = a.charCodeAt(0).toString(16).toUpperCase();
						return d.length < 2 && (d = '0' + d), '%' + d;
					}),
				);
			})(i);
		} catch {
			return r(i);
		}
	}
	function n(s) {
		this.message = s;
	}
	function o(s, i) {
		if (typeof s != 'string') throw new n('Invalid token specified');
		var h = (i = i || {}).header === !0 ? 0 : 1;
		try {
			return JSON.parse(t(s.split('.')[h]));
		} catch (u) {
			throw new n('Invalid token specified: ' + u.message);
		}
	}
	(n.prototype = new Error()), (n.prototype.name = 'InvalidTokenError');
	const REFRESH_TIMING_BUFFER_MS = 5e3,
		MIN_REFRESH_WAIT_MS = 1e4,
		DEFAULT_TOKEN_EXP_MS = 3e5;
	function getGuestTokenRefreshTiming(s) {
		const i = o(s),
			h = new Date(
				/[^0-9\.]/g.test(i.exp) ? i.exp : parseFloat(i.exp) * 1e3,
			);
		return (
			(h.toString() !== 'Invalid Date'
				? Math.max(MIN_REFRESH_WAIT_MS, h.getTime() - Date.now())
				: DEFAULT_TOKEN_EXP_MS) - REFRESH_TIMING_BUFFER_MS
		);
	}
	async function embedDashboard({
		id: s,
		supersetDomain: i,
		mountPoint: h,
		fetchGuestToken: u,
		dashboardUiConfig: a,
		debug: d = !1,
	}) {
		function c(...m) {
			d && console.debug(`[superset-embedded-sdk][dashboard ${s}]`, ...m);
		}
		c('embedding');
		function w() {
			let m = 0;
			return (
				a &&
					(a.hideTitle && (m += 1),
					a.hideTab && (m += 2),
					a.hideChartControls && (m += 8)),
				m
			);
		}
		async function E() {
			return new Promise((m) => {
				const _ = document.createElement('iframe'),
					S = a ? `?uiConfig=${w()}` : '',
					M = (a == null ? void 0 : a.filters) || {},
					v = Object.keys(M),
					I =
						v.length > 0
							? '&' +
							  v
									.map(
										(A) =>
											DASHBOARD_UI_FILTER_CONFIG_URL_PARAM_KEY[
												A
											] +
											'=' +
											M[A],
									)
									.join('&')
							: '';
				_.sandbox.add('allow-same-origin'),
					_.sandbox.add('allow-scripts'),
					_.sandbox.add('allow-presentation'),
					_.sandbox.add('allow-downloads'),
					_.sandbox.add('allow-forms'),
					_.sandbox.add('allow-popups'),
					(_.scrolling = 'no'),
					(_.style.overflow = 'hidden'),
					_.addEventListener('load', () => {
						const A = new MessageChannel(),
							k = A.port1,
							L = A.port2;
						_.contentWindow.postMessage(
							{
								type: IFRAME_COMMS_MESSAGE_TYPE,
								handshake: 'port transfer',
							},
							i,
							[L],
						),
							c('sent message channel to the iframe'),
							m(
								new Switchboard({
									port: k,
									name: 'superset-embedded-sdk',
									debug: d,
								}),
							);
					}),
					(_.src = `${i}/embedded/${s}${S}${I}`),
					h.replaceChildren(_),
					c('placed the iframe');
			});
		}
		const [T, l] = await Promise.all([u(), E()]);
		l.emit('guestToken', { guestToken: T }), c('sent guest token');
		async function f() {
			const m = await u();
			l.emit('guestToken', { guestToken: m }),
				setTimeout(f, getGuestTokenRefreshTiming(m));
		}
		setTimeout(f, getGuestTokenRefreshTiming(T));
		function g() {
			c('unmounting'), h.replaceChildren();
		}
		return {
			getScrollSize: () => l.get('getScrollSize'),
			unmount: g,
			getDashboardPermalink: (m) =>
				l.get('getDashboardPermalink', { anchor: m }),
			getActiveTabs: () => l.get('getActiveTabs'),
		};
	}
	(function (s, i) {
		const h = c('__supersetDomain').endsWith('/')
			? c('__supersetDomain').slice(0, -1)
			: c('__supersetDomain');
		async function u() {
			var l, f, g, b, R, y, m;
			await embedDashboard({
				id: c('__dashboardId') || '',
				supersetDomain: h,
				mountPoint: s.getElementById(c('__container')),
				fetchGuestToken: a,
				dashboardUiConfig: {
					hideTitle: JSON.parse(
						(l = c('__hideTitle')) != null ? l : !0,
					),
					hideTab: JSON.parse((f = c('__hideTab')) != null ? f : !0),
					hideChartControls: JSON.parse(
						(g = c('__hideChartControls')) != null ? g : !1,
					),
					filters: {
						...((b = c('__filterParams')) != null ? b : {}),
						visible: JSON.parse(
							(R = c('__showFilter')) != null ? R : !0,
						),
						expanded: JSON.parse(
							(y = c('__expandFilter')) != null ? y : !0,
						),
					},
				},
				debug: (m = c('__debug')) != null ? m : !1,
			}),
				setTimeout(async () => {
					E(
						`#${c('__container')} iframe { width: ${
							c('__width') || '100%'
						}; height: ${c('__height') || '4000px'}; border:0; }`,
					);
				}, 100);
		}
		u(),
			(i.report = {
				reload: function (l, f) {
					w('__dashboardId', l), f && w('__appParams', f), u();
				},
				getDashboards: function (l, f) {
					fetch(l, {
						method: 'GET',
						headers: {
							'Content-Type': 'application/json',
							'x-report-host': c('__supersetDomain'),
						},
					}).then(async function (g) {
						const b = await g.json();
						f(b);
					});
				},
			});
		async function a() {
			if (c('__dashboardId')) {
				const l = `${c('__appTokenApi')}?dashboardId=${c(
						'__dashboardId',
					)}&${d(c('__appParams'))}`,
					// f = T(c('__jwtKey') || 'jwToken');
					f = c('__jwtKey') || 'jwToken';
				return (
					await (
						await fetch(l, {
							method: 'GET',
							headers: {
								Authorization: `Bearer ${f}`,
								'x-username': `${c('__username')}`,
								'x-password': `${c('__password')}`,
								'Content-Type': 'application/json',
								'x-report-host': c('__supersetDomain'),
							},
						})
					).json()
				).token;
			} else return null;
		}
		function d(l, f) {
			var g = [],
				b;
			for (b in l)
				if (l.hasOwnProperty(b)) {
					var R = f ? f + '[' + b + ']' : b,
						y = l[b];
					g.push(
						y !== null && typeof y == 'object'
							? d(y, R)
							: encodeURIComponent(R) +
									'=' +
									encodeURIComponent(y),
					);
				}
			return g.join('&');
		}
		function c(l) {
			for (let f in i.dataLayer)
				if (i.dataLayer[f][0] == l) return i.dataLayer[f][1];
			return null;
		}
		function w(l, f) {
			for (let g in i.dataLayer)
				i.dataLayer[g][0] == l && (i.dataLayer[g][1] = f);
			return f;
		}
		function E(l) {
			var f = s.head || s.getElementsByTagName('head')[0],
				g = s.createElement('style');
			f.appendChild(g),
				(g.type = 'text/css'),
				g.styleSheet
					? (g.styleSheet.cssText = l)
					: g.appendChild(s.createTextNode(l));
		}
		function T(l) {
			const g = `; ${s.cookie}`.split(`; ${l}=`);
			if (g.length === 2) return g.pop().split(';').shift();
		}
		(c('__onLoadCompleted') || function (l) {})(this);
	})(document, window);
});
export default C();
