export const isIP = (s) => (/^\d+(\.\d+){3}$/.test(s) ? 4 : /:/.test(s) ? 6 : 0), isIPv4 = (s) => isIP(s) === 4, isIPv6 = (s) => isIP(s) === 6, isatty = () => false;
export default { isIP, isIPv4, isIPv6, isatty };
