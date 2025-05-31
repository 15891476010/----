import request from "@/utils/request";

const USERTRANSFER_BASE_URL = "/api/v1/user-transfer";

const UserTransferAPI = {
  /** 获取玩家投注表分页数据 */
  getPage(queryParams?: UserTransferPageQuery) {
    return request<any, PageResult<UserTransferPageVO[]>>({
      url: `${USERTRANSFER_BASE_URL}/page`,
      method: "get",
      params: queryParams,
    });
  },

  /**
   * 批量删除玩家投注表，多个以英文逗号(,)分割
   *
   * @param ids 玩家投注表ID字符串，多个以英文逗号(,)分割
   */
  deleteByIds(ids: string) {
    return request({
      url: `${USERTRANSFER_BASE_URL}/${ids}`,
      method: "delete",
    });
  },
};

export default UserTransferAPI;

/** 玩家投注表分页查询参数 */
export interface UserTransferPageQuery extends PageQuery {}

/** 玩家投注表分页对象 */
export interface UserTransferPageVO {
  id?: number;
  /** 用户id */
  player_id?: string;
  /** 游戏id */
  gid?: string;
  /** 投注金额 */
  bet_amount?: string;
  /** 盈利金额 */
  bet_amountwin_amount?: string;
  /** 盈利差值 */
  net_amount?: string;
  /** 币种 */
  currency?: string;
  /** 唯一订单号 */
  transactionid?: string;
  /** 母订单号 */
  parent_transactionid?: string;
  /** 订单是否已经结束 */
  is_end_round?: number;
  /** 当前订单10位时间戳 */
  timestamp?: string;
  /** 创建时间 */
  createTime?: Date;
  /** 更新时间 */
  updateTime?: Date;
}
